import logging
from dataclasses import dataclass, field
from app.services.storage_service import UPLOAD_DIR
import fitz  # pymupdf

logger = logging.getLogger(__name__)




@dataclass
class ParsedPage:
    number: int
    text: str
    char_count: int


@dataclass
class ParsedPDF:
    page_count: int
    total_chars: int
    pages: list[ParsedPage] = field(default_factory=list)

    @property
    def full_text(self) -> str:
        return "\n\n".join(p.text for p in self.pages)


class PDFParser:

    def parse(self, file_path: str) -> ParsedPDF:
        """Parse a PDF given its full file path."""
        logger.info("Parsing PDF: %s", file_path)
        return self._parse_path(file_path)

    def parse_by_id(self, paper_id: str) -> ParsedPDF:
        """Parse a PDF given a paper UUID — builds the path automatically."""
        file_path = f"{UPLOAD_DIR}/{paper_id}.pdf"
        logger.info("Parsing PDF by id: %s -> %s", paper_id, file_path)
        return self._parse_path(file_path)

    def _parse_path(self, file_path: str) -> ParsedPDF:
        with fitz.open(file_path) as doc:
            pages: list[ParsedPage] = []

            for page in doc:
                text = page.get_text()
                pages.append(ParsedPage(
                    number=page.number + 1,
                    text=text,
                    char_count=len(text),
                ))

            result = ParsedPDF(
                page_count=len(pages),
                total_chars=sum(p.char_count for p in pages),
                pages=pages,
            )

        logger.info(
            "Parsed %d pages, %d total chars from %s",
            result.page_count, result.total_chars, file_path,
        )
        return result
