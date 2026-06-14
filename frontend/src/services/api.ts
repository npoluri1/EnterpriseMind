import type { ChatResponse, SearchResult, ModelListResponse, MCPToolInfo } from "../types";

const API_BASE = "/api/v1";

export async function sendChatQuery(
  query: string,
  sessionId: string = "default"
): Promise<ChatResponse> {
  const res = await fetch(`${API_BASE}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, session_id: sessionId }),
  });
  if (!res.ok) throw new Error(`Chat API error: ${res.status}`);
  return res.json();
}

export async function searchQuery(
  q: string,
  collection: string = "all",
  topK: number = 10
): Promise<{ query: string; results: SearchResult[]; total: number }> {
  const params = new URLSearchParams({ q, collection, top_k: String(topK) });
  const res = await fetch(`${API_BASE}/search?${params}`);
  if (!res.ok) throw new Error(`Search API error: ${res.status}`);
  return res.json();
}

export async function getCollections(): Promise<Record<string, number>> {
  const res = await fetch(`${API_BASE}/collections`);
  if (!res.ok) throw new Error(`Collections API error: ${res.status}`);
  const data = await res.json();
  return data.collections;
}

// Model management API

export async function getModels(): Promise<ModelListResponse> {
  const res = await fetch(`${API_BASE}/models`);
  if (!res.ok) throw new Error(`Models API error: ${res.status}`);
  return res.json();
}

export async function switchModel(modelId: string) {
  const res = await fetch(`${API_BASE}/models/switch`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model_id: modelId }),
  });
  if (!res.ok) throw new Error(`Switch model API error: ${res.status}`);
  return res.json();
}

export async function switchTier(tier: string) {
  const res = await fetch(`${API_BASE}/models/tier`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tier }),
  });
  if (!res.ok) throw new Error(`Switch tier API error: ${res.status}`);
  return res.json();
}

export async function getActiveModel() {
  const res = await fetch(`${API_BASE}/models/active`);
  if (!res.ok) throw new Error(`Active model API error: ${res.status}`);
  return res.json();
}

// MCP API

export async function getMCPTools(sessionId: string = "default"): Promise<{ tools: MCPToolInfo[] }> {
  const res = await fetch(`${API_BASE}/mcp/tools?session_id=${encodeURIComponent(sessionId)}`);
  if (!res.ok) throw new Error(`MCP tools API error: ${res.status}`);
  return res.json();
}

// Health API

export async function getSystemHealth() {
  const res = await fetch(`${API_BASE}/health`);
  if (!res.ok) throw new Error(`Health API error: ${res.status}`);
  return res.json();
}

// RAG API

export async function runRAG(query: string, strategy: string = "hybrid") {
  const res = await fetch(`${API_BASE}/rag/query`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, strategy }),
  });
  if (!res.ok) throw new Error(`RAG API error: ${res.status}`);
  return res.json();
}

export function createWebSocket(): WebSocket {
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  const wsUrl = `${protocol}//${window.location.host}/ws/chat`;
  return new WebSocket(wsUrl);
}
