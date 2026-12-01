"""Session-scoped FastAPI routes for the existing document assistant."""

from __future__ import annotations

import re
import tempfile
import uuid
from pathlib import Path
from typing import Annotated

from fastapi import FastAPI, File, Header, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from langchain_core.documents import Document

from backend.ai_features import analyze_intent, analyze_sentiment, summarize_document
from backend.document_processor import extract_pages, split_documents
from backend.rag_pipeline import answer_question
from backend.vector_store import DocumentVectorStore

MAX_UPLOAD_BYTES = 10 * 1024 * 1024
SUPPORTED_EXTENSIONS = {".pdf", ".txt", ".docx"}
SESSION_ID_PATTERN = re.compile(r"^[A-Za-z0-9_-]{1,128}$")

app = FastAPI(title="IntelliAssist API", version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=False,
    allow_methods=["GET", "POST", "DELETE"],
    allow_headers=["Content-Type", "X-Session-ID"],
)


class StoredDocument(BaseModel):
    id: str
    name: str
    size: int
    chunks: list[Document]
    text: str


class SessionData:
    def __init__(self) -> None:
        self.documents: dict[str, StoredDocument] = {}
        self.vector_store: DocumentVectorStore | None = None


sessions: dict[str, SessionData] = {}


def get_session(session_id: str | None) -> SessionData:
    if not session_id or not SESSION_ID_PATTERN.fullmatch(session_id):
        raise HTTPException(status_code=400, detail="A valid X-Session-ID header is required.")
    if session_id not in sessions:
        sessions[session_id] = SessionData()
    return sessions[session_id]


def safe_gemini_error(error: Exception) -> HTTPException:
    message = str(error)
    if "429" in message or "quota" in message.lower() or "rate limit" in message.lower():
        return HTTPException(status_code=429, detail="Gemini rate limit reached. Please try again later.")
    if "503" in message or "unavailable" in message.lower() or "high demand" in message.lower():
        return HTTPException(status_code=503, detail="Gemini is temporarily unavailable. Please try again later.")
    return HTTPException(status_code=502, detail="The Gemini request failed. Please try again later.")


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "IntelliAssist API"}


@app.post("/api/documents/upload")
async def upload_documents(
    files: Annotated[list[UploadFile], File()],
    x_session_id: Annotated[str | None, Header()] = None,
) -> dict:
    session = get_session(x_session_id)
    if not files:
        raise HTTPException(status_code=422, detail="Choose at least one PDF, TXT, or DOCX file.")
    results = []
    for upload in files:
        name = Path((upload.filename or "").replace("\\", "/")).name
        suffix = Path(name).suffix.lower()
        if not name or suffix not in SUPPORTED_EXTENSIONS:
            raise HTTPException(status_code=415, detail=f"Unsupported file type: {suffix or 'unknown'}.")
        content = await upload.read(MAX_UPLOAD_BYTES + 1)
        if len(content) > MAX_UPLOAD_BYTES:
            raise HTTPException(status_code=413, detail=f"{name} exceeds the 10 MB upload limit.")
        if not content:
            raise HTTPException(status_code=422, detail=f"{name} is empty.")
        with tempfile.TemporaryDirectory(prefix="intelliassist-") as temp_dir:
            path = Path(temp_dir) / name
            path.write_bytes(content)
            try:
                pages = extract_pages(path)
                chunks = split_documents(pages)
                full_text = "\n\n".join(page.page_content for page in pages)
            except ValueError as error:
                raise HTTPException(status_code=422, detail=str(error)) from error
        if not chunks:
            raise HTTPException(status_code=422, detail=f"{name} contains no extractable text.")
        document_id = str(uuid.uuid4())
        for chunk in chunks:
            chunk.metadata["document_id"] = document_id
        try:
            if session.vector_store is None:
                session.vector_store = DocumentVectorStore()
            session.vector_store.add_documents(chunks)
        except Exception as error:
            raise HTTPException(status_code=500, detail=f"Could not index {name}.") from error
        stored = StoredDocument(
            id=document_id, name=name, size=len(content), chunks=chunks,
            text=full_text,
        )
        session.documents[document_id] = stored
        results.append({"id": document_id, "name": name, "size": len(content), "status": "processed", "chunks": len(chunks)})
    return {"documents": results}


@app.get("/api/documents")
def list_documents(x_session_id: Annotated[str | None, Header()] = None) -> dict:
    session = get_session(x_session_id)
    return {"documents": [doc.model_dump(exclude={"chunks", "text"}) for doc in session.documents.values()]}


@app.delete("/api/documents/{document_id}")
def remove_document(document_id: str, x_session_id: Annotated[str | None, Header()] = None) -> dict:
    session = get_session(x_session_id)
    if document_id not in session.documents:
        raise HTTPException(status_code=404, detail="Document not found in this session.")
    if session.vector_store and not session.vector_store.remove_document_id(document_id):
        raise HTTPException(status_code=500, detail="Could not remove the document from the active index.")
    del session.documents[document_id]
    if not session.documents:
        session.vector_store = None
    return {"removed": document_id}


class ChatRequest(BaseModel):
    question: str = Field(min_length=1, max_length=8000)
    conversation_id: str | None = None
    answer_preference: str | None = None


@app.post("/api/chat")
def chat(request: ChatRequest, x_session_id: Annotated[str | None, Header()] = None) -> dict:
    session = get_session(x_session_id)
    if not request.question.strip():
        raise HTTPException(status_code=422, detail="Question cannot be empty.")
    docs = [chunk for document in session.documents.values() for chunk in document.chunks]
    if not docs:
        return {"answer": "Upload a document to start asking questions.", "sources": [], "status": "no_documents"}
    if session.vector_store is None:
        raise HTTPException(status_code=500, detail="The document index is not available.")
    from backend.embeddings import TfidfRetriever
    try:
        result = answer_question(request.question, session.vector_store, TfidfRetriever(docs))
    except RuntimeError as error:
        raise safe_gemini_error(error) from error
    return {**result, "status": "complete" if result["sources"] else "no_evidence"}


class SummaryRequest(BaseModel):
    document_id: str
    summary_type: str = "short"


@app.post("/api/summarize")
def summarize(request: SummaryRequest, x_session_id: Annotated[str | None, Header()] = None) -> dict:
    session = get_session(x_session_id)
    document = session.documents.get(request.document_id)
    if not document:
        raise HTTPException(status_code=404, detail="Document not found in this session.")
    if request.summary_type not in {"short", "detailed", "sections"}:
        raise HTTPException(status_code=422, detail="summary_type must be short, detailed, or sections.")
    try:
        summary = summarize_document(document.text, detail=request.summary_type)
    except RuntimeError as error:
        raise safe_gemini_error(error) from error
    return {"summary": summary, "document_id": document.id, "summary_type": request.summary_type}


class AnalysisRequest(BaseModel):
    text: str = Field(min_length=1, max_length=20000)
    analysis_type: str


@app.post("/api/analyze")
def analyze(request: AnalysisRequest, x_session_id: Annotated[str | None, Header()] = None) -> dict:
    get_session(x_session_id)
    if not request.text.strip():
        raise HTTPException(status_code=422, detail="Text cannot be empty.")
    try:
        if request.analysis_type == "sentiment":
            result = analyze_sentiment(request.text)
        elif request.analysis_type == "intent":
            result = analyze_intent(request.text)
        else:
            raise HTTPException(status_code=422, detail="analysis_type must be sentiment or intent.")
    except RuntimeError as error:
        raise safe_gemini_error(error) from error
    return {"analysis_type": request.analysis_type, "result": result}
