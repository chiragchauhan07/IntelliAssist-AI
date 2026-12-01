"""In-memory FAISS storage for semantic document search."""

from langchain_core.documents import Document
import faiss  # Load the native FAISS DLL before TF-IDF initializes numerical runtimes.
from langchain_community.vectorstores import FAISS

from backend.embeddings import create_embedding_model


class DocumentVectorStore:
    """Store and search chunks from one or more uploaded documents."""

    def __init__(self, embeddings=None):
        self.embeddings = embeddings or create_embedding_model()
        self.store = None

    def add_documents(self, documents: list[Document]) -> None:
        if not documents:
            return
        if self.store is None:
            self.store = FAISS.from_documents(documents, self.embeddings)
        else:
            self.store.add_documents(documents)

    def search(self, query: str, k: int = 4) -> list[Document]:
        if self.store is None or not query.strip():
            return []
        return self.store.similarity_search(query, k=k)

    def remove_document(self, filename: str) -> bool:
        """Remove all chunks with the given source filename when supported."""
        if self.store is None:
            return False
        ids = [doc_id for doc_id, doc in self.store.docstore._dict.items()
               if doc.metadata.get("source") == filename]
        return self._remove_ids(ids)

    def remove_document_id(self, document_id: str) -> bool:
        """Remove chunks belonging to one uploaded API document."""
        if self.store is None:
            return False
        ids = [doc_id for doc_id, doc in self.store.docstore._dict.items()
               if doc.metadata.get("document_id") == document_id]
        return self._remove_ids(ids)

    def _remove_ids(self, ids: list[str]) -> bool:
        if self.store is None or not ids:
            return False
        self.store.delete(ids=ids)
        if not self.store.index_to_docstore_id:
            self.store = None
        return True
