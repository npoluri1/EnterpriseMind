export interface Source {
  title: string;
  url: string;
  type: string;
  relevance: number;
  content_preview?: string;
}

export interface CrossReference {
  type: string;
  id: string;
  context: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: Source[];
  crossReferences?: CrossReference[];
  contextCount?: Record<string, number>;
  queryType?: string;
  timestamp: Date;
  isStreaming?: boolean;
}

export interface ChatResponse {
  query: string;
  answer: string;
  query_type: string;
  sources: Source[];
  cross_references: CrossReference[];
  context_count: Record<string, number>;
}

export interface SearchResult {
  id: string;
  title: string;
  content: string;
  source_type: string;
  url: string;
  score: number;
  tags: string[];
}

export interface ModelInfo {
  id: string;
  name: string;
  provider: string;
  tier: "free" | "premium";
  description: string;
  context_window: number;
  supports_streaming: boolean;
  supports_vision: boolean;
  supports_tools: boolean;
  supports_image: boolean;
  supports_file: boolean;
  supports_audio: boolean;
  supports_video: boolean;
  cost_per_1k_input: number;
  cost_per_1k_output: number;
}

export interface ModelListResponse {
  active_model: ModelInfo;
  active_tier: string;
  free_models: ModelInfo[];
  premium_models: ModelInfo[];
}

export interface SwitchModelResponse {
  success: boolean;
  message: string;
  active_model: ModelInfo;
}

export interface MCPToolInfo {
  name: string;
  description: string;
  input_schema: Record<string, unknown>;
}

export interface SystemHealth {
  status: string;
  services: Record<string, { status: string; latency_ms?: number }>;
  version: string;
  uptime: string;
}

export interface RAGStrategyResult {
  answer: string;
  sources: Source[];
  strategy: string;
  confidence: number;
}
