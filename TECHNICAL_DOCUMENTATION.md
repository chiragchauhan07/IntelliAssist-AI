# Technical Documentation

## Architecture

`document_processor` extracts page-level LangChain `Document` objects, cleans whitespace, and splits text while copying its metadata. PDF pages have one-based page numbers; TXT and DOCX files have source names but no page number. The UI can later pass uploaded files as paths or temporary files.

`embeddings` contains two independent retrieval approaches. `TfidfRetriever` vectorizes chunk words with scikit-learn and ranks keyword overlap by cosine similarity. `create_embedding_model` loads the configured Hugging Face Sentence Transformers model through LangChain's adapter.

`vector_store` uses LangChain's FAISS integration. It stores chunks alongside their metadata, searches semantically, accepts multiple additions, and can remove all chunks associated with a filename.

## RAG workflow

1. `answer_question` checks the question and asks both the FAISS store and TF-IDF retriever for relevant chunks.
2. Results are merged and duplicate chunks removed.
3. Context includes source filenames and page values when available.
4. A LangChain prompt instructs Gemini to use only that context and say when evidence is missing.
5. The answer appends source filenames and page numbers, and the result also includes structured source references.

An empty retrieval result returns a no-evidence response without calling Gemini. API errors are raised as a clear `RuntimeError` so a future interface can display them.

## Gemini and configuration

RAG uses `ChatGoogleGenerativeAI` from `langchain-google-genai`; summaries and analysis call the official `google-genai` SDK. Both use the centrally configured Gemini 4 Hydrogen model ID `gemini-4-hydrogen` and `GEMINI_API_KEY`. `backend/config.py` loads `.env` and reads `GEMINI_MODEL`, `EMBEDDING_MODEL`, `CHUNK_SIZE`, and `CHUNK_OVERLAP`. The embedding default is `sentence-transformers/all-MiniLM-L6-v2`; query and document vectors use the same adapter.

Dependencies are pinned in `requirements.txt`. It excludes deprecated `google-generativeai`; `protobuf` is constrained to `>=5.29.5,<7` for compatibility with the pinned Streamlit runtime. The backend uses LangChain 1.x integrations and the official `google-genai` SDK.

## Additional AI features

`ai_features.py` provides short, detailed, and section-wise document summaries and Gemini-based sentiment and intent labels. It validates empty input. These are language-model classifications, not a separately trained sentiment model.

## Limitations

- The FAISS store is in memory and is not persisted between application runs.
- DOCX extraction is paragraph-based and does not retain pagination or table content.
- Scanned PDFs need OCR, which is not included.
- TF-IDF has no semantic understanding; it complements rather than replaces BERT retrieval.
- The no-evidence safeguard depends on retrieval returning no chunks; a later evaluation should tune relevance thresholds to reduce weak-context answers.
- Live Gemini calls require an API key and network access; automated tests use local fakes.
- The Gemini 4 Hydrogen model lookup succeeded during live verification, but text generation returned HTTP 503 due to high demand. Retry the live request later before relying on generation in a demo.
- `langchain-community` currently provides the LangChain FAISS adapter and emits an upstream sunset warning; the pinned adapter passed local FAISS tests.
