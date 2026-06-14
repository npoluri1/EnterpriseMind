"""MCP API - Model Context Protocol endpoints for tool discovery and invocation."""

import json
import logging
from fastapi import APIRouter, Request, HTTPException, WebSocket, WebSocketDisconnect
from pydantic import BaseModel

from app.core.mcp_service import get_mcp_service

logger = logging.getLogger(__name__)
router = APIRouter()


class MCPToolInfo(BaseModel):
    name: str
    description: str
    input_schema: dict


class MCPToolsResponse(BaseModel):
    tools: list[MCPToolInfo]


class MCPContextRequest(BaseModel):
    session_id: str
    key: str
    value: str


class MCPContextResponse(BaseModel):
    success: bool
    session_id: str


@router.get("/mcp/tools", response_model=MCPToolsResponse)
async def list_tools(request: Request, session_id: str = "default"):
    mcp = get_mcp_service()
    tools = mcp.get_available_tools(session_id)
    return MCPToolsResponse(tools=[MCPToolInfo(**t) for t in tools])


@router.post("/mcp/context", response_model=MCPContextResponse)
async def set_context(body: MCPContextRequest):
    mcp = get_mcp_service()
    mcp.set_context_variable(body.session_id, body.key, body.value)
    return MCPContextResponse(success=True, session_id=body.session_id)


@router.get("/mcp/context/{session_id}")
async def get_context(session_id: str, key: str):
    mcp = get_mcp_service()
    value = mcp.get_context_variable(session_id, key)
    if value is None:
        raise HTTPException(status_code=404, detail=f"Key '{key}' not found in session '{session_id}'")
    return {"session_id": session_id, "key": key, "value": value}


@router.get("/mcp/history/{session_id}")
async def get_history(session_id: str):
    mcp = get_mcp_service()
    ctx = mcp.get_session(session_id)
    if not ctx:
        raise HTTPException(status_code=404, detail=f"Session '{session_id}' not found")
    return {"session_id": session_id, "history": ctx.history[-50:]}
