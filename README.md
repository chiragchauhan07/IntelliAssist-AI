# IntelliAssist AI

IntelliAssist AI is a document assistant with a React client and a Python API. Upload PDF, TXT, or DOCX files, ask grounded questions, inspect citations, request summaries, or analyse text. Retrieval uses TF-IDF, Hugging Face sentence embeddings, FAISS, and Gemini 4 Hydrogen (`gemini-4-hydrogen`).

## Features

- Session-scoped document uploads and removal.
- Hybrid keyword and semantic retrieval with source citations.
- Short, detailed, and section-wise summaries.
- Gemini-based sentiment and intent analysis.
- Responsive React interface with the supplied Three.js Frogurt mascot.
- In-memory data: uploaded files and browser chat history are not durable.

## Project layout

```text
backend/                 document processing, retrieval, AI features, FastAPI API
frontend/                Vite + React + TypeScript application
tests/                   backend and API tests
.env.example             environment variable names and placeholders
PROJECT_PLAN.md          original plan with the current stack update
TECHNICAL_DOCUMENTATION.md
BACKEND_IMPLEMENTATION.md
```

## Setup

Use Python 3.11+ and a current Node.js release supported by Vite (Node 20.19+ or 22.12+). In the project root, create the Python environment and install backend dependencies:

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Set `GEMINI_API_KEY` in the local `.env`. Configuration also reads `GEMINI_MODEL`, `EMBEDDING_MODEL`, `CHUNK_SIZE`, and `CHUNK_OVERLAP`; the Gemini default is `gemini-4-hydrogen`. Never commit `.env` or expose the key to the frontend.

Install frontend packages:

```powershell
cd frontend
npm ci
cd ..
```

## Run locally

Start the API in one terminal from the project root:

```powershell
.venv\Scripts\python -m uvicorn backend.api.main:app --reload --host 127.0.0.1 --port 8000
```

Start the client in another terminal:

```powershell
cd frontend
npm run dev
```

Open the URL printed by Vite (normally `http://127.0.0.1:5173`). The API defaults to `http://127.0.0.1:8000`; set `VITE_API_URL` in `frontend/.env.local` only if the API uses another address.

## HTTP API

- `GET /api/health`
- `POST /api/documents/upload` (multipart field `files`, PDF/TXT/DOCX, 10 MB each)
- `GET /api/documents`
- `DELETE /api/documents/{document_id}`
- `POST /api/chat` (`question`)
- `POST /api/summarize` (`document_id`, `summary_type`)
- `POST /api/analyze` (`text`, `analysis_type`)

Every data endpoint requires an `X-Session-ID` header. The client keeps a random session ID in browser local storage. The server stores chunks and the FAISS index in process memory; restarting the API clears them. Conversation history is held only in browser memory.

## Tests and checks

```powershell
.venv\Scripts\python -m pytest -v
.venv\Scripts\python -m compileall -q backend tests
.venv\Scripts\python -m pip check
cd frontend
npm run typecheck
npm run build
```

Backend test results, real local FAISS and Sentence Transformer checks, the live Gemini result, and the synthetic PDF end-to-end run are recorded in [BACKEND_IMPLEMENTATION.md](BACKEND_IMPLEMENTATION.md). Gemini generation and RAG chat succeeded in the last live run; summary and sentiment returned HTTP 503, so provider availability remains variable.

## Limitations

- Documents and FAISS indices are in memory and are lost on an API restart.
- Chat history is not stored on the server and is lost on page refresh.
- The session identifier is not authentication; do not expose this prototype as a production multi-user service.
- Scanned PDF OCR and DOCX table extraction are not implemented.
- Gemini 4 Hydrogen live text generation and a document-grounded chat succeeded in the latest checks; summary and sentiment returned HTTP 503 during the same end-to-end run.
- Deep Search and voice input are intentionally not presented as working features.
