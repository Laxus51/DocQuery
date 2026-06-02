import logging
from typing import Any

from langchain_chroma import Chroma
from langchain_core.documents import Document
from langchain_core.prompts import ChatPromptTemplate
from langchain_openai import ChatOpenAI, OpenAIEmbeddings

from app.config import settings
from app.dependencies import get_chroma_client, load_documents_metadata
from app.models import ChatResponse, SourceChunk

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """You are a helpful assistant that answers questions based on the provided document context.

Rules:
- Only use information from the provided context to answer the question.
- If the context doesn't contain enough information to answer, say so clearly.
- Cite the sources you use to support your answers. Use bracketed numbers corresponding to the context list, e.g. [1], [2].
- Place citations at the end of sentences or clauses that use the source information.
- Only cite the sources you actually used. Do not include raw filenames or pages in the text, only the bracketed numbers.
- Be concise and accurate."""

HUMAN_PROMPT = """Context from uploaded documents:

{context}

---

Question: {question}

Answer the question based only on the context provided above."""


def _build_vectorstore() -> Chroma:
    """Build a LangChain Chroma vectorstore wrapper around the existing persistent collection."""
    embeddings = OpenAIEmbeddings(
        model="text-embedding-3-small",
        openai_api_key=settings.OPENAI_API_KEY,
    )
    return Chroma(
        client=get_chroma_client(),
        collection_name="rag_documents",
        embedding_function=embeddings,
    )


def _build_context(docs: list[Document]) -> str:
    """Format retrieved documents into a context string for the LLM prompt with clear indices."""
    parts: list[str] = []
    for i, doc in enumerate(docs):
        filename = doc.metadata.get("filename", "unknown")
        page = doc.metadata.get("page_number", 0)
        parts.append(f"[{i + 1}] Source: {filename} | Page {page}\nContent: {doc.page_content}")
    return "\n\n".join(parts)


def _extract_sources(docs: list[Document]) -> list[SourceChunk]:
    """Deduplicate and extract source metadata from retrieved documents."""
    seen: set[tuple[str, int]] = set()
    sources: list[SourceChunk] = []
    for doc in docs:
        filename = doc.metadata.get("filename", "unknown")
        page_number = doc.metadata.get("page_number", 0)
        key = (filename, page_number)
        if key not in seen:
            seen.add(key)
            sources.append(SourceChunk(
                filename=filename,
                page_number=page_number,
                content=doc.page_content[:300],
            ))
    return sources


async def ask_question(question: str) -> ChatResponse:
    """
    Run the full RAG pipeline:
    1. Check that documents exist in the store
    2. Retrieve the top-k most relevant chunks via similarity search
    3. Build a prompt with the retrieved context
    4. Generate an answer using gpt-4o-mini
    5. Parse citations from answer and return only the referenced sources
    """
    metadata_store = load_documents_metadata()
    if not metadata_store:
        raise ValueError("No documents have been uploaded. Please upload at least one PDF first.")

    vectorstore = _build_vectorstore()
    retriever = vectorstore.as_retriever(search_kwargs={"k": 3})

    docs: list[Document] = retriever.invoke(question)

    if not docs:
        return ChatResponse(
            answer="I couldn't find any relevant information in the uploaded documents to answer your question.",
            sources=[],
        )

    context = _build_context(docs)

    prompt = ChatPromptTemplate.from_messages([
        ("system", SYSTEM_PROMPT),
        ("human", HUMAN_PROMPT),
    ])

    llm = ChatOpenAI(
        model="gpt-4o-mini",
        openai_api_key=settings.OPENAI_API_KEY,
        temperature=0.1,
    )

    chain = prompt | llm
    response = chain.invoke({"context": context, "question": question})

    raw_answer = response.content or ""
    
    # Parse and normalize citations
    import re
    
    citations = re.findall(r'\[(\d+)\]', raw_answer)
    unique_citations = []
    for c in citations:
        val = int(c)
        if val not in unique_citations:
            unique_citations.append(val)
            
    final_sources = []
    index_map = {}
    for new_idx, old_idx in enumerate(unique_citations, start=1):
        if 1 <= old_idx <= len(docs):
            doc = docs[old_idx - 1]
            filename = doc.metadata.get("filename", "unknown")
            page_number = doc.metadata.get("page_number", 0)
            final_sources.append(SourceChunk(
                filename=filename,
                page_number=page_number,
                content=doc.page_content[:300],
            ))
            index_map[str(old_idx)] = str(new_idx)
            
    def replace_citation(match):
        old_num = match.group(1)
        return f"[{index_map[old_num]}]" if old_num in index_map else ""
        
    final_answer = re.sub(r'\[(\d+)\]', replace_citation, raw_answer)
    final_answer = re.sub(r'(?:,\s*)+(?=[.,])', '', final_answer)
    final_answer = re.sub(r'\s+([.,])', r'\1', final_answer)

    if not final_sources:
        final_sources = _extract_sources(docs)

    return ChatResponse(
        answer=final_answer,
        sources=final_sources,
    )
