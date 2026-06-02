import logging

from fastapi import APIRouter, File, HTTPException, UploadFile

from app.models import DeleteResponse, DocumentListResponse, ErrorResponse, UploadResponse
from app.services import document_service

logger = logging.getLogger(__name__)

router = APIRouter(tags=["documents"])


@router.post(
    "/upload",
    response_model=UploadResponse,
    responses={400: {"model": ErrorResponse}},
)
async def upload_documents(files: list[UploadFile] = File(...)) -> UploadResponse:
    """
    Upload one or more PDF files. Each file is parsed, chunked, embedded,
    and stored in ChromaDB for later retrieval.
    """
    if not files:
        raise HTTPException(status_code=400, detail="No files provided.")

    for f in files:
        if not f.filename or not f.filename.lower().endswith(".pdf"):
            raise HTTPException(
                status_code=400,
                detail=f"Invalid file type: '{f.filename}'. Only PDF files are accepted.",
            )

    uploaded: list = []
    for f in files:
        try:
            doc_info = await document_service.process_pdf(f)
            uploaded.append(doc_info)
        except Exception as e:
            logger.exception("Failed to process file '%s'", f.filename)
            raise HTTPException(
                status_code=500,
                detail=f"Failed to process '{f.filename}': {str(e)}",
            )

    return UploadResponse(documents=uploaded)


@router.get("/documents", response_model=DocumentListResponse)
async def list_documents() -> DocumentListResponse:
    """List all uploaded documents with their metadata."""
    documents = document_service.list_documents()
    return DocumentListResponse(documents=documents)


@router.delete(
    "/documents/{doc_id}",
    response_model=DeleteResponse,
    responses={404: {"model": ErrorResponse}},
)
async def delete_document(doc_id: str) -> DeleteResponse:
    """Delete a document and all its associated chunks from the vector store."""
    deleted = document_service.delete_document(doc_id)
    if not deleted:
        raise HTTPException(status_code=404, detail=f"Document '{doc_id}' not found.")
    return DeleteResponse(message=f"Document '{doc_id}' deleted successfully.")
