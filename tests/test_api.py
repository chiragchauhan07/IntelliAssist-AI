from fastapi.testclient import TestClient
from langchain_core.documents import Document

from backend.api import main


class FakeStore:
    def __init__(self):
        self.documents = []

    def add_documents(self, documents):
        self.documents.extend(documents)

    def search(self, query, k=4):
        return self.documents[:k]

    def remove_document_id(self, document_id):
        self.documents = [doc for doc in self.documents if doc.metadata.get("document_id") != document_id]
        return True


def setup_client(monkeypatch):
    main.sessions.clear()
    monkeypatch.setattr(main, "DocumentVectorStore", FakeStore)
    monkeypatch.setattr(
        main,
        "extract_pages",
        lambda path: [Document(page_content=path.read_text(), metadata={"source": path.name})],
    )
    monkeypatch.setattr(main, "split_documents", lambda pages: pages)
    return TestClient(main.app)


def test_api_health_and_session_validation(monkeypatch):
    client = setup_client(monkeypatch)
    assert client.get("/api/health").json()["status"] == "ok"
    assert client.get("/api/documents").status_code == 400


def test_upload_list_remove_and_session_isolation(monkeypatch):
    client = setup_client(monkeypatch)
    headers = {"X-Session-ID": "session-a"}
    other = {"X-Session-ID": "session-b"}
    upload = client.post(
        "/api/documents/upload", headers=headers,
        files=[
            ("files", ("facts.txt", b"The answer is 42.", "text/plain")),
            ("files", ("guide.pdf", b"PDF test content", "application/pdf")),
            ("files", ("notes.docx", b"DOCX test content", "application/vnd.openxmlformats-officedocument.wordprocessingml.document")),
        ],
    )
    assert upload.status_code == 200
    uploaded = upload.json()["documents"]
    assert {item["name"] for item in uploaded} == {"facts.txt", "guide.pdf", "notes.docx"}
    document = uploaded[0]
    assert document["status"] == "processed"
    assert len(client.get("/api/documents", headers=headers).json()["documents"]) == 3
    assert client.get("/api/documents", headers=other).json()["documents"] == []
    assert client.delete(f"/api/documents/{document['id']}", headers=other).status_code == 404
    assert client.delete(f"/api/documents/{document['id']}", headers=headers).status_code == 200
    assert len(client.get("/api/documents", headers=headers).json()["documents"]) == 2


def test_upload_rejects_unsupported_and_empty_files(monkeypatch):
    client = setup_client(monkeypatch)
    headers = {"X-Session-ID": "upload-errors"}
    unsupported = client.post(
        "/api/documents/upload", headers=headers,
        files=[("files", ("bad.csv", b"a,b", "text/csv"))],
    )
    empty = client.post(
        "/api/documents/upload", headers=headers,
        files=[("files", ("empty.txt", b"", "text/plain"))],
    )
    assert unsupported.status_code == 415
    assert empty.status_code == 422


def test_chat_routes_no_documents_without_gemini(monkeypatch):
    client = setup_client(monkeypatch)
    response = client.post("/api/chat", headers={"X-Session-ID": "empty"}, json={"question": "hello"})
    assert response.status_code == 200
    assert response.json()["status"] == "no_documents"


def test_summary_and_analysis_endpoints(monkeypatch):
    client = setup_client(monkeypatch)
    headers = {"X-Session-ID": "features"}
    upload = client.post(
        "/api/documents/upload", headers=headers,
        files=[("files", ("facts.txt", b"A short source text.", "text/plain"))],
    ).json()["documents"][0]
    monkeypatch.setattr(main, "summarize_document", lambda text, detail: f"{detail}: {text}")
    monkeypatch.setattr(main, "analyze_sentiment", lambda text: "neutral")
    assert client.post("/api/summarize", headers=headers, json={"document_id": upload["id"]}).json()["summary"].startswith("short:")
    sentiment = client.post("/api/analyze", headers=headers, json={"text": "A sentence", "analysis_type": "sentiment"})
    assert sentiment.json()["result"] == "neutral"


def test_gemini_errors_are_returned_safely(monkeypatch):
    client = setup_client(monkeypatch)
    headers = {"X-Session-ID": "gemini-error"}
    client.post(
        "/api/documents/upload", headers=headers,
        files=[("files", ("facts.txt", b"Evidence about planets.", "text/plain"))],
    )

    def fail(*args, **kwargs):
        raise RuntimeError("Gemini request failed: HTTP 503 service unavailable")

    monkeypatch.setattr(main, "answer_question", fail)
    response = client.post("/api/chat", headers=headers, json={"question": "What about planets?"})
    assert response.status_code == 503
    assert "API key" not in response.text
    assert "temporarily unavailable" in response.text
