"""Extract text from PDF, TXT, and DOCX files and split it into chunks."""

from pathlib import Path
import re

import fitz
from docx import Document as DocxDocument
from langchain_core.documents import Document

from backend.config import CHUNK_OVERLAP, CHUNK_SIZE


def clean_text(text: str) -> str:
    """Collapse repeated whitespace while keeping paragraph boundaries readable."""
    text = text.replace("\x00", " ")
    return re.sub(r"\s+", " ", text).strip()


def extract_pages(file_path: str | Path) -> list[Document]:
    """Return one LangChain document per PDF page or one per TXT/DOCX file."""
    path = Path(file_path)
    suffix = path.suffix.lower()
    pages: list[Document] = []
    try:
        if suffix == ".pdf":
            with fitz.open(path) as pdf:
                pages = [Document(page_content=page.get_text(), metadata={"page": number})
                         for number, page in enumerate(pdf, start=1)]
        elif suffix == ".txt":
            pages = [Document(page_content=path.read_text(encoding="utf-8-sig"), metadata={})]
        elif suffix == ".docx":
            docx = DocxDocument(path)
            text = "\n".join(paragraph.text for paragraph in docx.paragraphs)
            pages = [Document(page_content=text, metadata={})]
        else:
            raise ValueError(f"Unsupported file type: {suffix or '(no extension)'}")
    except (OSError, UnicodeError, fitz.FileDataError, fitz.EmptyFileError) as error:
        raise ValueError(f"Could not read {path.name}: {error}") from error
    except Exception as error:
        if isinstance(error, ValueError):
            raise
        raise ValueError(f"Could not extract text from {path.name}: {error}") from error

    result = []
    for page in pages:
        content = clean_text(page.page_content)
        if content:
            result.append(Document(page_content=content, metadata={"source": path.name, **page.metadata}))
    return result


def split_documents(pages: list[Document], chunk_size: int = CHUNK_SIZE,
                    overlap: int = CHUNK_OVERLAP) -> list[Document]:
    """Split text into overlapping character chunks, retaining source metadata."""
    if chunk_size < 1 or overlap < 0 or overlap >= chunk_size:
        raise ValueError("chunk_size must be positive and overlap between 0 and chunk_size")
    chunks = []
    step = chunk_size - overlap
    for page in pages:
        text = page.page_content
        for start in range(0, len(text), step):
            piece = text[start:start + chunk_size].strip()
            if piece:
                chunks.append(Document(page_content=piece, metadata=dict(page.metadata)))
    return chunks


def process_document(file_path: str | Path, chunk_size: int = CHUNK_SIZE,
                     overlap: int = CHUNK_OVERLAP) -> list[Document]:
    """Extract and chunk one supported document."""
    return split_documents(extract_pages(file_path), chunk_size, overlap)
