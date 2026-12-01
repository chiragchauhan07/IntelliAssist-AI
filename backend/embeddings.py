"""Keyword retrieval with TF-IDF and semantic embeddings with Sentence Transformers."""

from collections.abc import Sequence

from langchain_core.documents import Document
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from backend.config import EMBEDDING_MODEL


class TfidfRetriever:
    """Small keyword retriever that returns the most similar document chunks."""

    def __init__(self, documents: Sequence[Document]):
        self.documents = list(documents)
        self.vectorizer = TfidfVectorizer(stop_words="english")
        self.matrix = None
        if self.documents:
            try:
                self.matrix = self.vectorizer.fit_transform([doc.page_content for doc in self.documents])
            except ValueError as error:
                if "empty vocabulary" not in str(error):
                    raise

    def search(self, query: str, k: int = 4) -> list[Document]:
        if not query.strip() or self.matrix is None:
            return []
        scores = cosine_similarity(self.vectorizer.transform([query]), self.matrix).ravel()
        return [self.documents[index] for index in scores.argsort()[::-1][:k] if scores[index] > 0]


def create_embedding_model(model_name: str = EMBEDDING_MODEL):
    """Create the Hugging Face sentence-transformer adapter used by FAISS."""
    from langchain_huggingface import HuggingFaceEmbeddings
    return HuggingFaceEmbeddings(model_name=model_name)


