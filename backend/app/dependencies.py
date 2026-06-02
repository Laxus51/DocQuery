import json
import os
from pathlib import Path

import chromadb

from app.config import settings

_client: chromadb.ClientAPI | None = None
_collection: chromadb.Collection | None = None
_metadata_path: Path | None = None


def get_chroma_client() -> chromadb.ClientAPI:
    """Return the singleton ChromaDB persistent client."""
    global _client
    if _client is None:
        os.makedirs(settings.CHROMA_PERSIST_DIR, exist_ok=True)
        _client = chromadb.PersistentClient(path=settings.CHROMA_PERSIST_DIR)
    return _client


def get_collection() -> chromadb.Collection:
    """Return the singleton ChromaDB collection for RAG documents."""
    global _collection
    if _collection is None:
        client = get_chroma_client()
        _collection = client.get_or_create_collection(
            name="rag_documents",
            metadata={"hnsw:space": "cosine"},
        )
    return _collection


def _get_metadata_path() -> Path:
    """Return the path to the documents metadata JSON file."""
    global _metadata_path
    if _metadata_path is None:
        _metadata_path = Path(settings.CHROMA_PERSIST_DIR) / "documents_metadata.json"
    return _metadata_path


def load_documents_metadata() -> dict[str, dict]:
    """Load document metadata from the JSON file on disk."""
    path = _get_metadata_path()
    if path.exists():
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)
    return {}


def save_documents_metadata(metadata: dict[str, dict]) -> None:
    """Persist document metadata to the JSON file on disk."""
    path = _get_metadata_path()
    os.makedirs(path.parent, exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(metadata, f, indent=2, ensure_ascii=False)
