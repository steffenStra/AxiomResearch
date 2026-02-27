
import logging
from fastapi import APIRouter
from pydantic import BaseModel

from app.services.rag_service import RagMultiPaperService, RagSinglePaperService

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/chat",
    tags=["chat"]
)


class AskQuestionRequest(BaseModel):
    question: str
    paper_id: str | None = None

class ResearchRequest(BaseModel):
    question: str

@router.post("/ask_question")
async def ask_question(body: AskQuestionRequest):
    question = body.question
    paper_id = body.paper_id
    logger.info("Received question: %s for paper %s", question, paper_id)
    
    answer = await RagSinglePaperService().answer_question(
        paper_id,
        question)
    
    return {
        "question": question,
        "answer": answer
    }

    

@router.post("/research")
async def research(body: ResearchRequest):
    question = body.question

    logger.info("Received research request: %s", question)

    answer = await RagMultiPaperService().answer_question(
        question)
    
    return {
        "question": question,
        "answer": answer
    }