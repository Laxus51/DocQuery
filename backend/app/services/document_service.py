import os
import uuid
import tempfile
from datetime import datetime, timezone

from fastapi import UploadFile
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_openai import OpenAIEmbeddings

from app.config import settings
from app.models import DocumentInfo
from app.dependencies import get_collection, load_documents_metadata, save_documents_metadata


def _get_embeddings() -> OpenAIEmbeddings:
    """Create an OpenAI embeddings instance with the configured API key."""
    return OpenAIEmbeddings(
        model="text-embedding-3-small",
        openai_api_key=settings.OPENAI_API_KEY,
    )


async def process_pdf(file: UploadFile) -> DocumentInfo:
    """
    Process a single uploaded PDF file:
    1. Save to a temporary file
    2. Extract pages with PyPDFLoader
    3. Split into chunks using RecursiveCharacterTextSplitter (token-based)
    4. Generate embeddings via OpenAI text-embedding-3-small
    5. Store chunks + embeddings + metadata in ChromaDB
    6. Record document metadata in the JSON store
    """
    doc_id = str(uuid.uuid4())
    filename = file.filename or "unknown.pdf"

    with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as tmp:
        content = await file.read()
        tmp.write(content)
        tmp_path = tmp.name

    try:
        loader = PyPDFLoader(tmp_path)
        pages = loader.load()
        page_count = len(pages)

        text_splitter = RecursiveCharacterTextSplitter.from_tiktoken_encoder(
            encoding_name="cl100k_base",
            chunk_size=settings.CHUNK_SIZE,
            chunk_overlap=settings.CHUNK_OVERLAP,
        )
        chunks = text_splitter.split_documents(pages)

        if chunks:
            embeddings_model = _get_embeddings()
            texts = [chunk.page_content for chunk in chunks]
            embeddings = embeddings_model.embed_documents(texts)

            ids: list[str] = []
            metadatas: list[dict] = []
            for i, chunk in enumerate(chunks):
                ids.append(f"{doc_id}_{i}")
                metadatas.append({
                    "doc_id": doc_id,
                    "filename": filename,
                    "page_number": chunk.metadata.get("page", 0) + 1,
                    "chunk_index": i,
                })

            collection = get_collection()
            collection.add(
                ids=ids,
                documents=texts,
                embeddings=embeddings,
                metadatas=metadatas,
            )

        doc_info = DocumentInfo(
            doc_id=doc_id,
            filename=filename,
            page_count=page_count,
            chunk_count=len(chunks),
            uploaded_at=datetime.now(timezone.utc).isoformat(),
        )

        metadata_store = load_documents_metadata()
        metadata_store[doc_id] = doc_info.model_dump()
        save_documents_metadata(metadata_store)

        return doc_info
    finally:
        os.unlink(tmp_path)


def list_documents() -> list[DocumentInfo]:
    """Return metadata for all uploaded documents."""
    metadata_store = load_documents_metadata()
    return [DocumentInfo(**doc) for doc in metadata_store.values()]


def delete_document(doc_id: str) -> bool:
    """
    Delete a document and all its chunks from ChromaDB and the metadata store.
    Returns True if the document existed and was deleted, False if not found.
    """
    metadata_store = load_documents_metadata()
    if doc_id not in metadata_store:
        return False

    collection = get_collection()
    results = collection.get(where={"doc_id": doc_id}, include=[])
    if results["ids"]:
        collection.delete(ids=results["ids"])

    del metadata_store[doc_id]
    save_documents_metadata(metadata_store)
    return True
