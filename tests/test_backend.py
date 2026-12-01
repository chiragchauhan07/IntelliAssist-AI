from pathlib import Path

import pytest
import fitz
from docx import Document as DocxDocument
from langchain_core.documents import Document
from langchain_core.embeddings import Embeddings

from backend.ai_features import analyze_intent, analyze_sentiment, summarize_document
from backend.document_processor import extract_pages, split_documents
from backend.embeddings import TfidfRetriever, create_embedding_model
from backend.rag_pipeline import answer_question, retrieve_context
from backend.vector_store import DocumentVectorStore


def test_txt_extraction_and_chunk_metadata(tmp_path: Path):
    path = tmp_path / "notes.txt"
    path.write_text("  alpha   beta gamma delta  ", encoding="utf-8")
    pages = extract_pages(path)
    chunks = split_documents(pages, chunk_size=10, overlap=2)
    assert pages[0].page_content == "alpha beta gamma delta"
    assert chunks[0].metadata["source"] == "notes.txt"
    assert len(chunks) > 1


def test_pdf_and_docx_extraction(tmp_path: Path):
    pdf_path = tmp_path / "guide.pdf"
    with fitz.open() as pdf:
        page = pdf.new_page()
        page.insert_text((72, 72), "PDF evidence")
        pdf.save(pdf_path)
    docx_path = tmp_path / "notes.docx"
    docx = DocxDocument()
    docx.add_paragraph("DOCX evidence")
    docx.save(docx_path)
    assert extract_pages(pdf_path)[0].metadata["page"] == 1
    assert extract_pages(pdf_path)[0].page_content == "PDF evidence"
    assert extract_pages(docx_path)[0].page_content == "DOCX evidence"


def test_corrupt_pdf_is_reported(tmp_path: Path):
    path = tmp_path / "broken.pdf"
    path.write_bytes(b"not a PDF")
    with pytest.raises(ValueError, match="Could not read|Could not extract"):
        extract_pages(path)


def test_empty_and_invalid_documents(tmp_path: Path):
    empty = tmp_path / "empty.txt"
    empty.write_text("  ", encoding="utf-8")
    assert extract_pages(empty) == []
    with pytest.raises(ValueError, match="Unsupported"):
        extract_pages(tmp_path / "file.csv")


def test_chunk_overlap_and_validation():
    docs = split_documents([Document(page_content="abcdefghij", metadata={"page": 2})], 6, 2)
    assert docs[0].page_content[-2:] == docs[1].page_content[:2]
    assert docs[1].metadata["page"] == 2
    with pytest.raises(ValueError):
        split_documents([], 4, 4)


def test_tfidf_keyword_retrieval():
    docs = [Document(page_content="cats eat fish"), Document(page_content="cars use fuel")]
    assert TfidfRetriever(docs).search("fish", 1)[0].page_content == "cats eat fish"


class FakeEmbeddings(Embeddings):
    def embed_documents(self, texts):
        return [[float("cats" in text), float("cars" in text)] for text in texts]

    def embed_query(self, text):
        return [float("cats" in text), float("cars" in text)]


def test_faiss_empty_add_search_and_remove():
    store = DocumentVectorStore(FakeEmbeddings())
    assert store.search("cats") == []
    store.add_documents([Document(page_content="cats purr", metadata={"source": "a.txt"}),
                         Document(page_content="cars drive", metadata={"source": "b.txt"})])
    assert store.search("cats", 1)[0].metadata["source"] == "a.txt"
    assert store.remove_document("a.txt")
    assert store.search("cars", 1)[0].metadata["source"] == "b.txt"


def test_sentence_transformer_document_and_query_dimensions_match():
    embeddings = create_embedding_model()
    document_vectors = embeddings.embed_documents(["Students use examples to train a model."])
    query_vector = embeddings.embed_query("How does a model learn?")
    assert len(document_vectors) == 1
    assert len(document_vectors[0]) == len(query_vector) > 0
    store = DocumentVectorStore(embeddings)
    store.add_documents([Document(page_content="Students use examples to train a model.", metadata={"source": "lesson.txt"})])
    assert store.store.index.d == len(query_vector)
    assert store.search("How does a model learn?", 1)[0].metadata["source"] == "lesson.txt"


def test_hybrid_retrieval_combines_sources_and_deduplicates_chunks():
    shared = Document(page_content="Cats are small mammals.", metadata={"source": "cats.txt"})
    other = Document(page_content="Cats hunt mice at night.", metadata={"source": "night.txt"})

    class Store:
        def search(self, query, k):
            return [shared]

    results = retrieve_context("cats mammals", Store(), TfidfRetriever([shared, other]))
    assert results == [shared, other]


def test_rag_empty_evidence_does_not_call_model():
    class EmptyStore:
        def search(self, query, k):
            return []

    result = answer_question("unknown", EmptyStore(), TfidfRetriever([]), llm=object())
    assert result["sources"] == []
    assert "could not find" in result["answer"]


def test_rag_answer_and_source_citation():
    class Store:
        def search(self, query, k):
            return [Document(page_content="The answer is 42.", metadata={"source": "guide.pdf", "page": 3})]

    class Response:
        content = "The answer is 42 [guide.pdf, page 3]."

    def fake_model(prompt):
        assert "The answer is 42." in prompt.to_string()
        return Response()

    result = answer_question("What is the answer?", Store(), TfidfRetriever([]), llm=fake_model)
    assert "42" in result["answer"]
    assert "guide.pdf, page 3" in result["answer"]
    assert result["sources"] == [{"source": "guide.pdf", "page": 3}]


class FakeGenAI:
    class Models:
        def generate_content(self, **kwargs):
            class Result:
                text = "neutral"
            return Result()

    models = Models()


def test_ai_features_call_client_and_validate_input():
    client = FakeGenAI()
    assert summarize_document("A document", client=client) == "neutral"
    assert analyze_sentiment("Text", client=client) == "neutral"
    assert analyze_intent("Text", client=client) == "neutral"
    with pytest.raises(ValueError):
        summarize_document(" ", client=client)


def test_ai_features_report_sdk_errors():
    class FailingClient:
        class Models:
            def generate_content(self, **kwargs):
                raise OSError("service unavailable")

        models = Models()

    with pytest.raises(RuntimeError, match="Gemini request failed: service unavailable"):
        analyze_sentiment("Text", client=FailingClient())
