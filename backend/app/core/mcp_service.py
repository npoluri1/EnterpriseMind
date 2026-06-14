"""MCP (Model Context Protocol) Service - enables tool/context sharing between models."""

import json
import logging
import asyncio
from typing import Any, Optional, Callable
from dataclasses import dataclass, field

logger = logging.getLogger(__name__)


@dataclass
class MCPTool:
    name: str
    description: str
    input_schema: dict
    handler: Optional[Callable] = None


@dataclass
class MCPContext:
    session_id: str
    variables: dict = field(default_factory=dict)
    history: list[dict] = field(default_factory=list)
    tools: dict[str, MCPTool] = field(default_factory=dict)


class MCPService:
    """Model Context Protocol service for tool registration and context management."""

    def __init__(self):
        self._sessions: dict[str, MCPContext] = {}
        self._global_tools: dict[str, MCPTool] = {}
        self._register_builtin_tools()

    def _register_builtin_tools(self):
        self.register_tool(MCPTool(
            name="search_knowledge_base",
            description="Search the enterprise knowledge base for relevant documents",
            input_schema={
                "type": "object",
                "properties": {
                    "query": {"type": "string", "description": "Search query"},
                    "top_k": {"type": "integer", "description": "Number of results", "default": 5},
                },
                "required": ["query"],
            },
        ))
        self.register_tool(MCPTool(
            name="list_available_models",
            description="List all available LLM models (free and premium)",
            input_schema={
                "type": "object",
                "properties": {
                    "tier": {"type": "string", "enum": ["free", "premium", "all"], "default": "all"},
                },
            },
        ))
        self.register_tool(MCPTool(
            name="switch_model",
            description="Switch the active LLM model at runtime",
            input_schema={
                "type": "object",
                "properties": {
                    "model_id": {"type": "string", "description": "Model ID to switch to"},
                },
                "required": ["model_id"],
            },
        ))
        self.register_tool(MCPTool(
            name="get_system_health",
            description="Get system health status for all services",
            input_schema={"type": "object", "properties": {}},
        ))
        self.register_tool(MCPTool(
            name="execute_code",
            description="Execute code snippet in a sandboxed environment",
            input_schema={
                "type": "object",
                "properties": {
                    "code": {"type": "string", "description": "Code to execute"},
                    "language": {"type": "string", "description": "Programming language"},
                },
                "required": ["code", "language"],
            },
        ))

    def register_tool(self, tool: MCPTool):
        self._global_tools[tool.name] = tool
        logger.info(f"MCP tool registered: {tool.name}")

    def get_or_create_session(self, session_id: str) -> MCPContext:
        if session_id not in self._sessions:
            self._sessions[session_id] = MCPContext(
                session_id=session_id,
                tools=dict(self._global_tools),
            )
        return self._sessions[session_id]

    def get_session(self, session_id: str) -> Optional[MCPContext]:
        return self._sessions.get(session_id)

    def get_available_tools(self, session_id: str) -> list[dict]:
        ctx = self.get_or_create_session(session_id)
        return [
            {
                "name": t.name,
                "description": t.description,
                "input_schema": t.input_schema,
            }
            for t in ctx.tools.values()
        ]

    def get_tool(self, name: str) -> Optional[MCPTool]:
        return self._global_tools.get(name)

    def set_context_variable(self, session_id: str, key: str, value: Any):
        ctx = self.get_or_create_session(session_id)
        ctx.variables[key] = value

    def get_context_variable(self, session_id: str, key: str) -> Optional[Any]:
        ctx = self.get_or_create_session(session_id)
        return ctx.variables.get(key)

    def add_to_history(self, session_id: str, role: str, content: str, metadata: Optional[dict] = None):
        ctx = self.get_or_create_session(session_id)
        ctx.history.append({
            "role": role,
            "content": content,
            "metadata": metadata or {},
        })
        if len(ctx.history) > 100:
            ctx.history = ctx.history[-100:]

    def build_system_prompt(self, session_id: str, base_prompt: str = "") -> str:
        ctx = self.get_or_create_session(session_id)
        tools_desc = []
        for t in ctx.tools.values():
            tools_desc.append(f"- {t.name}: {t.description}")
        tool_section = "\n".join(tools_desc) if tools_desc else "No tools available."
        var_section = "\n".join(
            f"- {k}: {v}" for k, v in ctx.variables.items()
        ) if ctx.variables else "No context variables set."
        return f"""{base_prompt}

## Available Tools (MCP)
{tool_section}

## Context Variables
{var_section}

## Instructions
- Use available tools when needed to gather information.
- If a tool fails, try an alternative approach.
- Always cite sources when using retrieved information.
"""


_mcp_service: Optional[MCPService] = None


def get_mcp_service() -> MCPService:
    global _mcp_service
    if _mcp_service is None:
        _mcp_service = MCPService()
    return _mcp_service
