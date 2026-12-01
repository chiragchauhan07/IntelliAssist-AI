# Backend Implementation

## Implemented

- `backend/document_processor.py`: extracts PDF pages, TXT text, and DOCX paragraphs; cleans and chunks text with source/page metadata.
- `backend/embeddings.py`: TF-IDF keyword search and lazy construction of the Hugging Face embedding adapter.
- `backend/vector_store.py`: FAISS semantic indexing, multi-document additions, search, and source-based removal.
- `backend/rag_pipeline.py`: hybrid retrieval, grounded LangChain prompt, Gemini response, and source references.
- `backend/ai_features.py`: official Google Gen AI SDK calls for summaries, sentiment, and intent.
- `backend/config.py`: shared model and chunk settings.

## Dependencies

`requirements.txt` pins LangChain 1.x integrations, `google-genai` (not the deprecated `google-generativeai`), Streamlit, and `protobuf>=5.29.5,<7`. Verified environment: Python 3.12.4, PyMuPDF 1.26.3, python-docx 1.1.2, scikit-learn 1.5.2, sentence-transformers 5.2.0, faiss-cpu 1.16.0, langchain-community 0.4.2, langchain-core 1.8.5, langchain-google-genai 4.5.3, langchain-huggingface 1.2.3, google-genai 3.6.1, protobuf 6.33.6, Streamlit 1.67.0, python-dotenv 1.2.1, and pytest 9.1.1. `pip check` reported no broken requirements, and the deprecated `google-generativeai` distribution is absent. Gemini 4 Hydrogen is configured centrally as `gemini-4-hydrogen`. BERT model files are downloaded by Sentence Transformers on first use. Gemini needs `GEMINI_API_KEY` from `.env` or the deployment environment.

## Test and use

Run `python -m pytest -v` in the project virtual environment. The final run passed all 13 tests. Tests cover PDF/TXT/DOCX extraction, chunking, TF-IDF ranking, FAISS add/search/delete, hybrid retrieval and deduplication, source citations, and Gemini helper behavior with a fake client. The FAISS test fake implements LangChain's `Embeddings` interface. A separate test generates real vectors with `sentence-transformers/all-MiniLM-L6-v2`, verifies matching query/document dimensions, then stores and retrieves a real model vector through FAISS. `compileall` succeeded. Live Gemini was tested separately without printing the key.

The backend is not an HTTP service or Streamlit application yet. Create a document vector store, add the chunks from each uploaded file, build a TF-IDF retriever over all active chunks, then call `answer_question` with both. Remove document chunks with `remove_document(filename)` and rebuild the keyword retriever from the remaining chunks.

## Known limitations and next work

No OCR, DOCX table extraction, durable index storage, Streamlit integration, chat history, or deployment is included. `remove_document` uses LangChain FAISS deletion and may rebuild the in-memory index.

## Verification results

- **Tests:** 13 passed, 0 failed (`.venv` Python 3.12.4; `python -m pytest -v`).
- **Compilation:** `python -m compileall -q backend tests` succeeded.
- **Dependencies:** `pip check` reported no broken requirements; `protobuf` is 6.33.6 (`<7`); deprecated `google-generativeai` is not installed.
- **FAISS:** Passed empty search, document addition, correct nearest-document lookup, deletion, retrieval after deletion, and BERT-vector insertion/retrieval with matching index dimensions.
- **BERT embeddings:** Passed live local inference with `sentence-transformers/all-MiniLM-L6-v2`; document and query vectors had the same non-zero dimension.
- **Gemini API:** `models.get` succeeded and returned `models/gemini-4-hydrogen`, confirming connectivity and model-ID recognition. `generate_content` returned HTTP 503 `UNAVAILABLE`: “This model is currently experiencing high demand.” Text generation is therefore not confirmed yet. SDK errors are wrapped as `RuntimeError` and covered by a passing test.
- **Warnings:** LangChain Community emits a deprecation warning because that package is being sunset; FAISS operations passed with the pinned 0.4.2 package.
