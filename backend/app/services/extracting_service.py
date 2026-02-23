from pydantic import BaseModel, Field

from app.services.llm_service import get_llm


class Metadata(BaseModel):
    title: str = Field(description="The title of the paper")
    authors: list[str] = Field(description="List of author names")
    abstract: str = Field(description="The abstract of the paper")

class ExtractingService:
    def __init__(self):
        pass

    async def extract(self, full_text: str) -> Metadata:
        llm = get_llm(temperature=0.1)
        structured_llm = llm.with_structured_output(Metadata, method="function_calling")
        return await structured_llm.ainvoke(full_text)