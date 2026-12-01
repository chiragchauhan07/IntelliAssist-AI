"""Simple hybrid retrieval and grounded Gemini question answering."""

from langchain_core.documents import Document
from langchain_core.prompts import ChatPromptTemplate
from backend.config import GEMINI_MODEL
from backend.embeddings import TfidfRetriever
from backend.vector_store import DocumentVectorStore

PROMPT = ChatPromptTemplate.from_messages([
    ("system", "Answer using only the supplied document context. If it does not contain the answer, say so clearly. Cite sources as [filename, page N] when page metadata is available."),
    ("human", "Context:\n{context}\n\nQuestion: {question}"),
])


def retrieve_context(question: str, vector_store: DocumentVectorStore,
                     keyword_retriever: TfidfRetriever, k: int = 4) -> list[Document]:
    """Combine semantic and keyword results, removing duplicate chunks."""
    found = vector_store.search(question, k) + keyword_retriever.search(question, k)
    unique: dict[tuple, Document] = {}
    for doc in found:
        key = (doc.metadata.get("source"), doc.metadata.get("page"), doc.page_content)
        unique.setdefault(key, doc)
    return list(unique.values())


def answer_question(question: str, vector_store: DocumentVectorStore,
                    keyword_retriever: TfidfRetriever, llm=None, k: int = 4) -> dict:
    """Retrieve evidence and ask Gemini to answer; return answer plus citations."""
    if not question.strip():
        raise ValueError("Question cannot be empty")
    sources = retrieve_context(question, vector_store, keyword_retriever, k)
    if not sources:
        return {"answer": "I could not find relevant information in the uploaded documents.", "sources": []}
    context = "\n\n".join(f"[{doc.metadata.get('source', 'document')}, page {doc.metadata['page']}] {doc.page_content}"
                           if "page" in doc.metadata else f"[{doc.metadata.get('source', 'document')}] {doc.page_content}"
                           for doc in sources)
    try:
        if llm is None:
            from langchain_google_genai import ChatGoogleGenerativeAI
            llm = ChatGoogleGenerativeAI(model=GEMINI_MODEL, temperature=0)
        model = llm
        response = (PROMPT | model).invoke({"context": context, "question": question})
    except Exception as error:
        raise RuntimeError(f"Gemini request failed: {error}") from error
    citations = [{"source": doc.metadata.get("source"), "page": doc.metadata.get("page")} for doc in sources]
    citation_text = "; ".join(
        f"{item['source']}" + (f", page {item['page']}" if item["page"] is not None else "")
        for item in citations
    )
    return {"answer": f"{response.content}\n\nSources: {citation_text}", "sources": citations}
