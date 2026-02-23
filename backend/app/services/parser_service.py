import logging
from dataclasses import dataclass, field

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
    def __init__(self, file_path: str):
        self.file_path = file_path

    def parse(self) -> ParsedPDF:
        logger.info("Parsing PDF: %s", self.file_path)

        with fitz.open(self.file_path) as doc:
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
            result.page_count, result.total_chars, self.file_path,
        )
        return result
