import logging
from dataclasses import dataclass
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.orm import joinedload

from app.db.models import Chunk, Paper
from app.db.session import AsyncSessionLocal
from app.services.embedding_service import EmbeddingService

logger = logging.getLogger(__name__)

TOP_K = 5


@dataclass
class RetrievedChunk:
    chunk_id: UUID
    paper_id: UUID
    title: str
    content: str
    page_number: int | None
    section: str | None
    score: float


class RetrieverService:
    def __init__(self):
        self.embedding_service = EmbeddingService()

    async def retrieve(
        self,
        query: str,
        top_k: int = TOP_K,
    ) -> list[RetrievedChunk]:
        """Embed the query and return the top-k most similar chunks.

        If paper_id is given, search is scoped to that paper only.
        """
        embedded = await self.embedding_service.embed_text(query)
        query_vector = embedded[0].embedding

        search_query = (
            select(
                Chunk,
                Chunk.embedding.cosine_distance(query_vector).label("distance"),
            )
            .where(Chunk.embedding.is_not(None))
            .order_by("distance")
            .limit(top_k)
            .options(joinedload(Chunk.paper))
        )

        async with AsyncSessionLocal() as db:
            result = await db.execute(search_query)
            rows = result.all()

        chunks = [
            RetrievedChunk(
                chunk_id=row.Chunk.id,
                paper_id=row.Chunk.paper_id,
                title=row.Chunk.paper.title,
                content=row.Chunk.content,
                page_number=row.Chunk.page_number,
                section=row.Chunk.section,
                score=1.0 - row.distance,
            )
            for row in rows
        ]

        logger.info("Retrieved %d chunks (top_k=%d)", len(chunks), top_k)
        return chunks

