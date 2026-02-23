
from uuid import UUID
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.models import Paper

class LibraryService:
    def __init__(self,db: AsyncSession):
        self.db = db

    async def fetch_all_papers(self):
        result = await self.db.execute(select(Paper))
        papers = result.scalars().all()
        return papers
    
    async def fetch_paper_by_id(self, paper_id: UUID):
        result = await self.db.execute(select(Paper).where(Paper.id == paper_id))
        paper = result.scalar_one_or_none()
        return paper
    
