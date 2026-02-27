import logging
import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.db.models import Paper, Chunk, PaperStatus
from app.services.storage_service import StorageService
from app.services.parser_service import PDFParser
from app.services.extracting_service import ExtractingService
from app.services.embedding_service import EmbeddingService
from app.services.library_service import LibraryService

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/papers",
    tags=["papers"]
)


@router.get("/fetch_all")
async def get_papers(db: AsyncSession = Depends(get_db)):
    return await LibraryService(db).fetch_all_papers()


@router.get("/fetch_one/{paper_id}")
async def get_paper_by_id(paper_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    paper = await LibraryService(db).fetch_paper_by_id(paper_id)
    if not paper:
        raise HTTPException(status_code=404, detail="Paper not found")
    return paper


@router.get("/file/{paper_id}")
async def get_paper_file(paper_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    paper = await LibraryService(db).fetch_paper_by_id(paper_id)
    if not paper:
        raise HTTPException(status_code=404, detail="Paper not found")
    path = Path(paper.file_path)
    if not path.exists():
        raise HTTPException(status_code=404, detail="File not found on disk")
    return FileResponse(path, media_type="application/pdf")


@router.delete("/{paper_id}", status_code=204)
async def delete_paper(paper_id: uuid.UUID, db: AsyncSession = Depends(get_db)):
    paper = await LibraryService(db).fetch_paper_by_id(paper_id)
    if not paper:
        raise HTTPException(status_code=404, detail="Paper not found")
    path = Path(paper.file_path)
    if path.exists():
        path.unlink()
    await db.delete(paper)
    await db.commit()
    logger.info("Deleted paper: id=%s", paper_id)


@router.post("")
async def upload_paper(
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
):
    logger.info("Upload request received: filename=%s content_type=%s", file.filename, file.content_type)

    if file.content_type != "application/pdf":
        logger.warning("Rejected upload: unsupported content type '%s'", file.content_type)
        raise HTTPException(status_code=400, detail="Only PDF files are accepted")

    # Step 1 - Store the file
    file_path, file_id = StorageService().upload_paper(file)

    # Step 2 - Parse the PDF into text
    parsed_pdf = PDFParser().parse(file_path)

    # Step 3 - Extract metadata via LLM
    metadata = await ExtractingService().extract(parsed_pdf.full_text)

    # Step 4 - Chunk + embed
    embedded_chunks = await EmbeddingService().embed_text(parsed_pdf.full_text)

    # Step 5 - Persist Data
    paper = Paper(
        id=file_id,
        title=metadata.title,
        authors=metadata.authors,
        abstract=metadata.abstract,
        file_path=file_path,
        status=PaperStatus.processed,
    )
    db.add(paper)


    for ec in embedded_chunks:
        db.add(Chunk(
            paper_id=paper.id,
            content=ec.chunk.text,
            embedding=ec.embedding,
            token_count=len(ec.chunk.text.split()),
        ))

    await db.commit()

    logger.info("Paper stored successfully: id=%s title=%s chunks=%d", paper.id, paper.title, len(embedded_chunks))
    return {
        "id": str(paper.id),
        "filename": file.filename,
        "title": paper.title,
        "status": paper.status,
    }


