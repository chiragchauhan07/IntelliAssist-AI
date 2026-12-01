# Technical Documentation

## Architecture

`document_processor` extracts page-level LangChain `Document` objects, cleans whitespace, and splits text while copying its metadata. PDF pages have one-based page numbers; TXT and DOCX files have source names but no page number. The FastAPI upload route writes each file to a temporary path and removes it after extraction.

`embeddings` contains two independent retrieval approaches. `TfidfRetriever` vectorizes chunk words with scikit-learn and ranks keyword overlap by cosine similarity. `create_embedding_model` loads the configured Hugging Face Sentence Transformers model through LangChain's adapter.

`vector_store` uses LangChain's FAISS integration. It stores chunks alongside their metadata, searches semantically, accepts multiple additions, and can remove all chunks associated with a filename.

## RAG workflow

1. `answer_question` checks the question and asks both the FAISS store and TF-IDF retriever for relevant chunks.
2. Results are merged and duplicate chunks removed.
3. Context includes source filenames and page values when available.
4. A LangChain prompt instructs Gemini to use only that context and say when evidence is missing.
5. The answer appends source filenames and page numbers, and the result also includes structured source references.

An empty retrieval result returns a no-evidence response without calling Gemini. The Python library raises a clear `RuntimeError` for provider failures; FastAPI translates these into safe HTTP status messages for the client. The current no-evidence check does not score-filter low-relevance FAISS matches.

## Gemini and configuration

RAG uses `ChatGoogleGenerativeAI` from `langchain-google-genai`; summaries and analysis call the official `google-genai` SDK. Both use the centrally configured Gemini 4 Hydrogen model ID `gemini-4-hydrogen` and `GEMINI_API_KEY`. `backend/config.py` loads `.env` and reads `GEMINI_MODEL`, `EMBEDDING_MODEL`, `CHUNK_SIZE`, and `CHUNK_OVERLAP`. The embedding default is `sentence-transformers/all-MiniLM-L6-v2`; query and document vectors use the same adapter.

Dependencies are pinned in `requirements.txt`. It excludes deprecated `google-generativeai`; `protobuf` is constrained to `>=5.29.5,<7`. The backend uses LangChain 1.x integrations and the official `google-genai` SDK.

## Additional AI features

`ai_features.py` provides short, detailed, and section-wise document summaries and Gemini-based sentiment and intent labels. It validates empty input. These are language-model classifications, not a separately trained sentiment model.

## Limitations

- The FAISS store is in memory and is not persisted between application runs.
- DOCX extraction is paragraph-based and does not retain pagination or table content.
- Scanned PDFs need OCR, which is not included.
- TF-IDF has no semantic understanding; it complements rather than replaces BERT retrieval.
- The no-evidence safeguard depends on retrieval returning no chunks; it does not score-filter low-relevance semantic matches.
- Live Gemini calls require an API key and network access. A live generation smoke test and an end-to-end RAG chat succeeded, while the same end-to-end run received HTTP 503 for summary and sentiment calls.
- `langchain-community` currently provides the LangChain FAISS adapter and emits an upstream sunset warning; the pinned adapter passed local FAISS tests.

## React client and FastAPI bridge

The client lives in `frontend/` and uses Vite, React, TypeScript, Tailwind CSS 4's Vite plugin, Motion, Lucide, Three.js, and React Markdown. The alias `@/` points to `frontend/src/`. `ai-agent-mascot.tsx` is the supplied Frogurt component with its WebGL fallback; the controlled chat input keeps unsupported voice and web-search actions unavailable.

`backend/api/main.py` exposes the existing Python functions through FastAPI. Each data request uses the `X-Session-ID` header. Documents and a FAISS index are kept in a process-local session map. Keyword retrieval is built from that session's current chunks for each question. A document is removed by its unique metadata ID through FAISS deletion. This local prototype boundary is not user authentication or durable storage.

API routes are `GET /api/health`, `POST /api/documents/upload`, `GET /api/documents`, `DELETE /api/documents/{document_id}`, `POST /api/chat`, `POST /api/summarize`, and `POST /api/analyze`. Uploads accept PDF, TXT, and DOCX up to 10 MB per file. CORS allows the Vite localhost origins. Gemini service errors become generic 429, 503, or 502 responses so provider details and credentials are not sent to the browser.

Chat history remains in browser memory and is not stored by the API. OCR, DOCX tables, authentication, persistent document storage, and external search are not implemented. The app does not present Deep Search or voice input as working features.

## Current test status

See `BACKEND_IMPLEMENTATION.md` for executed Python tests, real local FAISS and Sentence Transformer checks, live Gemini results, and React typecheck/build results.
