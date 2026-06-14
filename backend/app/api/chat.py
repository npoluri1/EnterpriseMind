"""Chat API - main interface for querying the EnterpriseMind agent."""

import json
import logging
from fastapi import APIRouter, Depends, Request, WebSocket, WebSocketDisconnect
from pydantic import BaseModel

logger = logging.getLogger(__name__)

router = APIRouter()


class ChatRequest(BaseModel):
    query: str
    session_id: str = "default"


class ChatResponse(BaseModel):
    query: str
    answer: str
    query_type: str
    sources: list[dict]
    cross_references: list[dict]
    context_count: dict


@router.post("/chat", response_model=ChatResponse)
async def chat(request: Request, body: ChatRequest):
    supervisor = getattr(request.app.state, "supervisor", None)
    if supervisor is None:
        return ChatResponse(
            query=body.query,
            answer="Knowledge agent is not initialized. Start the backend with proper API keys or set LOCAL_MODE=true.",
            query_type="general",
            sources=[],
            cross_references=[],
            context_count={},
        )
    try:
        result = await supervisor.chat(body.query, body.session_id)
        return ChatResponse(**result)
    except Exception as e:
        logger.error(f"Chat error: {e}", exc_info=True)
        return ChatResponse(
            query=body.query,
            answer=f"I encountered an error while processing your request. Please try again or rephrase.\n\nError: {str(e)[:200]}",
            query_type="general",
            sources=[],
            cross_references=[],
            context_count={},
        )


@router.websocket("/ws/chat")
async def websocket_chat(websocket: WebSocket):
    await websocket.accept()
    supervisor = websocket.app.state.supervisor
    try:
        while True:
            data = await websocket.receive_text()
            msg = json.loads(data)
            query = msg.get("query", "")
            session_id = msg.get("session_id", "default")
            result = await supervisor.chat(query, session_id)
            await websocket.send_json(result)
    except WebSocketDisconnect:
        logger.info("WebSocket client disconnected")
