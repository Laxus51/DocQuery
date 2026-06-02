import logging

from fastapi import APIRouter, HTTPException

from app.models import ChatRequest, ChatResponse, ErrorResponse
from app.services import chat_service

logger = logging.getLogger(__name__)

router = APIRouter(tags=["chat"])


@router.post(
    "/chat",
    response_model=ChatResponse,
    responses={
        400: {"model": ErrorResponse},
        500: {"model": ErrorResponse},
    },
)
async def chat(request: ChatRequest) -> ChatResponse:
    """
    Accept a question and return an LLM-generated answer grounded in
    the uploaded documents, along with the source chunks used.
    """
    try:
        response = await chat_service.ask_question(request.question)
        return response
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.exception("Chat request failed")
        error_type = type(e).__name__
        raise HTTPException(
            status_code=500,
            detail=f"LLM processing error ({error_type}): {str(e)}",
        )
