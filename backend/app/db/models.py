import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, JSON, Enum, ForeignKey, Integer, Text
from sqlalchemy.dialects.postgresql import UUID, TIMESTAMP
from sqlalchemy.orm import declarative_base, relationship
from pgvector.sqlalchemy import Vector
import enum

Base = declarative_base()


class PaperStatus(str, enum.Enum):
    uploaded = "uploaded"
    processed = "processed"


class Paper(Base):
    __tablename__ = "papers"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    title = Column(String, nullable=True)
    authors = Column(JSON, default=[])
    abstract = Column(String, nullable=True)
    file_path = Column(String, nullable=False)
    status = Column(Enum(PaperStatus), default=PaperStatus.uploaded)
    uploaded_at = Column(TIMESTAMP(timezone=True), default=lambda: datetime.now(timezone.utc))

    chunks = relationship("Chunk", back_populates="paper", cascade="all, delete-orphan")


class Chunk(Base):
    __tablename__ = "chunks"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    paper_id = Column(UUID(as_uuid=True), ForeignKey("papers.id", ondelete="CASCADE"), nullable=False)
    content = Column(Text, nullable=False)
    page_number = Column(Integer, nullable=True)
    section = Column(String, nullable=True)
    embedding = Column(Vector(1536), nullable=True)  # text-embedding-3-small dimensions
    token_count = Column(Integer, nullable=True)
    created_at = Column(TIMESTAMP(timezone=True), default=lambda: datetime.now(timezone.utc))

    paper = relationship("Paper", back_populates="chunks")
