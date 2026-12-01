# IntelliAssist AI

IntelliAssist AI is an academic document assistant. It prepares PDF, TXT, and DOCX content for keyword and semantic search, then uses retrieval-augmented generation (RAG) to answer questions with document sources.

## Problem and objectives

Long documents take time to search and understand. This project demonstrates document extraction, NLP retrieval, embeddings, a FAISS vector index, and grounded Gemini responses in a beginner-friendly system.

## Features

- Extract PDF, TXT, and DOCX text while retaining PDF page numbers.
- Split extracted text into overlapping chunks.
- Retrieve using TF-IDF keywords and BERT-based sentence-transformer embeddings.
- Store and search semantic vectors with FAISS; support multiple documents and removal.
- Answer questions with LangChain and Gemini, returning source metadata and declining when retrieval finds no evidence.
- Generate short, detailed, or section-wise summaries and run sentiment/intent analysis.

## Technology

Python, PyMuPDF, python-docx, scikit-learn, Hugging Face Sentence Transformers (`sentence-transformers/all-MiniLM-L6-v2`), FAISS, LangChain, the official Google Gen AI SDK, and Gemini 4 Hydrogen (`gemini-4-hydrogen`). Streamlit is pinned with protobuf `<7` for the planned UI, which is outside this backend stage.

## Project layout

```text
backend/                 document processing, retrieval, RAG, AI features
tests/                   focused backend tests
.env.example             local configuration template
PROJECT_PLAN.md          complete project plan copied from the original
TECHNICAL_DOCUMENTATION.md
BACKEND_IMPLEMENTATION.md
```

## Setup

Use Python 3.11 or newer. In a terminal at the project root:

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Set `GEMINI_API_KEY` in `.env`. `GEMINI_MODEL` defaults to `gemini-4-hydrogen`; `EMBEDDING_MODEL`, `CHUNK_SIZE`, and `CHUNK_OVERLAP` also load from `.env`. Alternatively, configure the key as a Streamlit Cloud secret when the UI is added. Never commit `.env` or secrets.

## Using the backend

The backend is a Python library at this stage; there is no app entry point yet. Call `process_document(path)` to obtain LangChain chunks, add the chunks to `DocumentVectorStore`, build a `TfidfRetriever` over the same chunks, and call `answer_question(question, vector_store, keyword_retriever)`. Summarization and analysis functions are in `backend.ai_features`.

Run the test suite with `python -m pytest`.

## Status

Backend verification results and remaining limitations are recorded in `BACKEND_IMPLEMENTATION.md`. Not yet built: Streamlit pages, chat history, and deployment. The Gemini model setting is centralized in `backend/config.py`.
