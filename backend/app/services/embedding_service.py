import logging
from dataclasses import dataclass

from openai import AsyncOpenAI

from app.core.config import settings

logger = logging.getLogger(__name__)


CHUNK_SIZE = 512      # characters per chunk
CHUNK_OVERLAP = 64    # characters of overlap between consecutive chunks


@dataclass
class TextChunk:
    index: int
    text: str
    start: int   # character offset in the original text
    end: int


@dataclass
class EmbeddedChunk:
    chunk: TextChunk
    embedding: list[float]


def chunk_text(text: str) -> list[TextChunk]:
    """Split text into overlapping chunks of fixed character length."""
    chunks: list[TextChunk] = []
    start = 0
    index = 0

    while start < len(text):
        end = min(start + CHUNK_SIZE, len(text))
        chunks.append(TextChunk(index=index, text=text[start:end], start=start, end=end))
        index += 1
        start += CHUNK_SIZE - CHUNK_OVERLAP  # slide forward with overlap

    logger.info("Chunked text into %d chunks (size=%d overlap=%d)", len(chunks), CHUNK_SIZE, CHUNK_OVERLAP)
    return chunks


class EmbeddingService:
    def __init__(self):
        self._client = AsyncOpenAI(
            api_key=settings.openrouter_api_key,
            base_url="https://openrouter.ai/api/v1",
        )
        self._model = settings.openrouter_embedding_model

    async def _embed_chunks(self, chunks: list[TextChunk]) -> list[EmbeddedChunk]:
        """Embed a list of TextChunks and return EmbeddedChunks."""
        texts = [c.text for c in chunks]

        logger.info("Requesting embeddings for %d chunks via %s", len(texts), self._model)

        response = await self._client.embeddings.create(
            model=self._model,
            input=texts,
        )

        
        embedded = [
            EmbeddedChunk(chunk=chunk, embedding=item.embedding)
            for chunk, item in zip(chunks, response.data)
        ]

        logger.info("Received %d embeddings (dim=%d)", len(embedded), len(embedded[0].embedding))
        return embedded

    async def embed_text(self, full_text: str) -> list[EmbeddedChunk]:
        """Convenience method: chunk a full text then embed all chunks."""
        chunks = chunk_text(full_text)
        return await self._embed_chunks(chunks)
