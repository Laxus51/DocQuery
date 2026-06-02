from pydantic import BaseModel, Field


class DocumentInfo(BaseModel):
    """Metadata for an uploaded document."""

    doc_id: str
    filename: str
    page_count: int
    chunk_count: int
    uploaded_at: str


class DocumentListResponse(BaseModel):
    """Response schema for listing all documents."""

    documents: list[DocumentInfo]


class UploadResponse(BaseModel):
    """Response schema after uploading one or more PDFs."""

    documents: list[DocumentInfo]


class DeleteResponse(BaseModel):
    """Response schema after deleting a document."""

    message: str


class ChatRequest(BaseModel):
    """Request schema for the chat endpoint."""

    question: str = Field(..., min_length=1, description="The question to ask")


class SourceChunk(BaseModel):
    """A source chunk returned alongside an answer."""

    filename: str
    page_number: int
    content: str


class ChatResponse(BaseModel):
    """Response schema for the chat endpoint."""

    answer: str
    sources: list[SourceChunk]


class ErrorResponse(BaseModel):
    """Generic error response."""

    detail: str
