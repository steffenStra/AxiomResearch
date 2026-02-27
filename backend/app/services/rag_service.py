import logging
from typing import Annotated, Literal, Sequence, TypedDict
from langgraph.graph import END, START, StateGraph
from langgraph.prebuilt import create_react_agent
from pydantic import BaseModel, Field

from langchain_core.messages import BaseMessage, HumanMessage, AIMessage, SystemMessage
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_core.runnables import RunnablePassthrough
from langchain_core.tools import tool
from langchain.agents import create_agent
from uuid_utils import uuid4
from langgraph.graph.message import add_messages


from app.services.llm_service import get_llm
from app.services.parser_service import PDFParser
from app.utils.prompt_loader import PromptLoader
from app.services.retriever_service import RetrieverService
from app.utils.graph_logger import GraphFileLogger

logger = logging.getLogger(__name__)

MAX_RESEARCHER_CALLS = 2


# ── Single-paper chain ────────────────────────────────────────────────────────

class RagSinglePaperService:
    def __init__(self):
        self.llm = get_llm(temperature=0.3)
        self.parser = PDFParser()

    def create_chain(self, paper_id: str):
        prompt = PromptLoader().load_template("single_paper_chat.md")

        def get_paper_text(_: str) -> str:
            try:
                return self.parser.parse_by_id(paper_id).full_text
            except Exception as e:
                logger.exception("Failed to load paper text %s: %s", paper_id, e)
                return f"[Error: Could not load paper text - {e}]"

        return (
            {"context": get_paper_text, "question": RunnablePassthrough()}
            | prompt
            | self.llm
            | StrOutputParser()
        )

    async def answer_question(self, paper_id: str, question: str) -> str:
        return await self.create_chain(paper_id).ainvoke(question)


# ── Retrieval tool ────────────────────────────────────────────────────────────

class RetrieveInput(BaseModel):
    query: str = Field(..., description="The question to search relevant chunks for")

@tool("retrive_chunks", args_schema=RetrieveInput, return_direct=False)
async def retrieve_chunks(query: str) -> str:
    """Retrieve relevant text chunks from the PGVector database."""
    retriever = RetrieverService()
    chunks = await retriever.retrieve(query)
    if not chunks:
        return "No relevant chunks found in the database for this query."
    return "\n\n".join(
        f"Chunk {i+1} in {chunk.title}:\n{chunk.content}"
        for i, chunk in enumerate(chunks)
    )


# ── Multi-paper agent graph ───────────────────────────────────────────────────

class AgentState(TypedDict):
    messages: Annotated[Sequence[BaseMessage], add_messages]
    next: Literal["Researcher", "Synthesizer", "FINISH"]
    research_complete: bool
    researcher_calls: int
    synthesizer_called: bool


class RagMultiPaperService:
    def __init__(self):
        self.llm = get_llm(temperature=0.1)


    async def _researcher_node(self, state: AgentState) -> dict:
        agent = create_agent(
            model=self.llm,
            tools=[retrieve_chunks],
            system_prompt="""You are a research assistant with access to a paper database.
Your ONLY job is to call the 'retrive_chunks' tool to gather relevant text from papers.
Do NOT answer from your own knowledge. Only retrieve and report what the tool returns.
Call the tool at least once. When done retrieving, summarise your findings including the paper title for each chunk.""",
        )


        result = await agent.ainvoke({"messages": list(state["messages"])})
        return {
            "messages": result["messages"],
            "researcher_calls": state["researcher_calls"] + 1,
        }

    def _supervisor_node(self, state: AgentState) -> dict:
        synthesizer_called = state.get("synthesizer_called", False)
        researcher_calls = state.get("researcher_calls", 0)

        # Evaluate before call.
        if synthesizer_called:
            logger.info("Supervisor: synthesizer done → FINISH")
            return {"next": "FINISH", "research_complete": True,
                    "researcher_calls": researcher_calls, "synthesizer_called": True}

        if researcher_calls > 0:
            logger.info("Supervisor: researcher done → Synthesizer")
            return {"next": "Synthesizer", "research_complete": False,
                    "researcher_calls": researcher_calls, "synthesizer_called": False}


        class SupervisorDecision(BaseModel):
            next: Literal["Researcher", "Synthesizer", "FINISH"] = Field(description="The next agent to call or FINISH when done")

        supervisor_prompt = ChatPromptTemplate.from_messages([
            ("system", """You are coordinating two agents:

            - Researcher: retrieves relevant chunks from papers
            - Synthesizer: writes the final grounded answer

            Rules you MUST follow:
            1. If almost no paper chunks appear in the conversation history yet → choose Researcher
            2. If Researcher has returned at least one meaningful chunk → choose Synthesizer
            3. Only choose FINISH after Synthesizer has answered

            Current researcher calls: {researcher_calls}

            You MUST respond with valid JSON only, no other text. Example: {{"next": "Researcher"}}"""),
            MessagesPlaceholder("messages"),
        ])


        structured_llm = self.llm.with_structured_output(SupervisorDecision, method="json_mode")
        chain = supervisor_prompt | structured_llm

        decision: SupervisorDecision = chain.invoke({"messages": list(state["messages"]),
                                                    "researcher_calls": researcher_calls
                                                    })


        logger.info("Supervisor → %s (researcher_calls=%d)", decision.next, researcher_calls)

        return {
            "next": decision.next,
            "research_complete": decision.next == "FINISH",
            "researcher_calls": researcher_calls,
            "synthesizer_called": False,
        }

    def _synthesizer_node(self, state: AgentState) -> dict:
        prompt = ChatPromptTemplate.from_messages([
            ("system", """You are a research synthesizer. Write a final answer using ONLY the
            information retrieved by the Researcher (tool results and summaries above).
            Do NOT add knowledge from your own training. If no retrieved chunks are present, say so.

            Format:
            1. Structured Markdown answer with inline citations like (Paper Title)
            2. A **References** section at the bottom listing every cited paper as a bullet list."""),
            MessagesPlaceholder("messages"),
        ])
        chain = prompt | self.llm
        response = chain.invoke({"messages": list(state["messages"])})
        return {
            "messages": [AIMessage(content=response.content)],
            "next": "FINISH",
            "research_complete": True,
            "synthesizer_called": True,
        }

    def create_graph(self):
        workflow = StateGraph(AgentState)

        workflow.add_node("Supervisor", self._supervisor_node)
        workflow.add_node("Researcher", self._researcher_node)
        workflow.add_node("Synthesizer", self._synthesizer_node)

        workflow.add_edge(START, "Supervisor")
        workflow.add_conditional_edges(
            "Supervisor",
            lambda state: state["next"] if state["next"] != "FINISH" else END,
        )
        workflow.add_edge("Researcher", "Supervisor")
        workflow.add_edge("Synthesizer", "Supervisor")

        return workflow.compile()

    async def answer_question(self, question: str) -> str:
        graph = self.create_graph()

        initial_state: AgentState = {
            "messages": [HumanMessage(content=question)],
            "next": "Supervisor",
            "research_complete": False,
            "researcher_calls": 0,
            "synthesizer_called": False,
        }

        config = {
            "configurable": {"thread_id": f"{uuid4()}"},
            "callbacks": [GraphFileLogger()],
        }

        result = await graph.ainvoke(initial_state, config=config)
        return result["messages"][-1].content
