from langchain_openai import ChatOpenAI
from pydantic import BaseModel, Field

from app.core.config import settings

OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1"


def get_llm(temperature: float = 0.3) -> ChatOpenAI:
    """Return a LangChain ChatOpenAI instance pointed at OpenRouter."""
    return ChatOpenAI(
        model=settings.openrouter_model,
        api_key=settings.openrouter_api_key,
        base_url=OPENROUTER_BASE_URL,
        temperature=temperature,
    )


# ─── Example: structured output ───────────────────────────────────────────────

class PaperSummary(BaseModel):
    title: str = Field(description="The title of the paper")
    research_question: str = Field(description="The main research question or objective")
    methodology: str = Field(description="The methods used in the study")
    key_findings: list[str] = Field(description="The most important findings")
    conclusion: str = Field(description="The overall conclusion")


async def summarise_paper(text: str) -> PaperSummary:
    """
    Example of structured completion.
    .with_structured_output() makes the LLM always return a typed PaperSummary —
    no manual JSON parsing needed.
    """
    llm = get_llm(temperature=0.1)

    structured_llm = llm.with_structured_output(PaperSummary, method="function_calling")

    return await structured_llm.ainvoke(
        f"Summarise the following research paper:\n\n{text}"
    )
