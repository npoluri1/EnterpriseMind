import React, { useEffect } from "react";
import { X, Brain, Zap, Database, MessageSquare, Network, Cpu, FileText, BarChart3, Server, Cloud, Code2, Search } from "lucide-react";

const MODAL_CONTENT: Record<string, { title: string; icon: React.ReactNode; color: string; sections: { title: string; items: { label: string; desc: string; icon?: React.ReactNode }[] }[] }> = {
  "multi-agent": {
    title: "Multi-Agent System",
    icon: <Network className="w-5 h-5" />,
    color: "from-blue-600 to-purple-600",
    sections: [
      {
        title: "Specialist Agents",
        items: [
          { label: "Supervisor Agent", desc: "Query classification & routing to the right specialist", icon: <Brain className="w-4 h-4" /> },
          { label: "RAG Agent", desc: "Retrieval-Augmented Generation across Confluence docs", icon: <FileText className="w-4 h-4" /> },
          { label: "Code Agent", desc: "Source code analysis via tree-sitter AST parsing", icon: <Code2 className="w-4 h-4" /> },
          { label: "Jira Agent", desc: "Ticket tracking, sprint analysis, issue resolution", icon: <BarChart3 className="w-4 h-4" /> },
          { label: "Database Agent", desc: "Schema discovery, query analysis, data lineage", icon: <Database className="w-4 h-4" /> },
          { label: "On-Prem Agent", desc: "Server config analysis across dev/sit/ft/dr/prod", icon: <Server className="w-4 h-4" /> },
          { label: "Cloud Agent", desc: "AWS/Azure/GCP resource discovery & monitoring", icon: <Cloud className="w-4 h-4" /> },
          { label: "MCP Agent", desc: "Model Context Protocol tool sharing & context", icon: <MessageSquare className="w-4 h-4" /> },
        ],
      },
      {
        title: "Orchestration",
        items: [
          { label: "LangGraph StateGraph", desc: "Directed graph workflow for multi-step reasoning" },
          { label: "Cross-Reference Linking", desc: "Auto-links entities across Jira/GitHub/Confluence" },
          { label: "Memory Saver", desc: "Conversation checkpointing across sessions" },
        ],
      },
    ],
  },
  rag: {
    title: "RAG Pipeline",
    icon: <Zap className="w-5 h-5" />,
    color: "from-cyan-500 to-blue-500",
    sections: [
      {
        title: "Retrieval Strategies",
        items: [
          { label: "Simple Retrieval", desc: "Basic vector search across selected collections" },
          { label: "Hybrid Retrieval", desc: "Vector + keyword search across all collections", icon: <Search className="w-4 h-4" /> },
          { label: "Hierarchical", desc: "LLM-guided domain selection then vector search" },
          { label: "Graph-Enhanced", desc: "Augments results with Neo4j knowledge graph data", icon: <Network className="w-4 h-4" /> },
          { label: "Multi-Hop", desc: "Query expansion for deeper, iterative retrieval" },
        ],
      },
      {
        title: "Pipeline Stages",
        items: [
          { label: "Embedding", desc: "Multi-provider text embeddings (OpenAI/Ollama/local)" },
          { label: "Retrieval", desc: "Milvus vector DB or local store search" },
          { label: "Re-ranking", desc: "LLM-based relevance scoring of retrieved docs" },
          { label: "Generation", desc: "Context-grounded answer synthesis with citations" },
        ],
      },
    ],
  },
  vectordb: {
    title: "Vector Database",
    icon: <Database className="w-5 h-5" />,
    color: "from-cyan-500 to-teal-500",
    sections: [
      {
        title: "Collections",
        items: [
          { label: "Confluence", desc: "Documentation pages, design docs, and diagrams" },
          { label: "Jira", desc: "Tickets, epics, sprints, and issue descriptions" },
          { label: "GitHub", desc: "Source code, PRs, and workflow files" },
          { label: "GitLab", desc: "Source code, MRs, and pipeline configs" },
          { label: "Database", desc: "Table schemas, columns, and relationships" },
          { label: "On-Prem", desc: "Server configs and service definitions" },
          { label: "Cloud (AWS/Azure/GCP)", desc: "Resource metadata and configurations" },
        ],
      },
      {
        title: "Technology",
        items: [
          { label: "Milvus", desc: "Primary vector database for production deployments" },
          { label: "Local Store", desc: "File-based fallback for development mode" },
          { label: "384-dim Vectors", desc: "Consistent embedding dimensionality" },
          { label: "Hybrid Search", desc: "Vector similarity + keyword matching" },
        ],
      },
    ],
  },
  mcp: {
    title: "Model Context Protocol",
    icon: <MessageSquare className="w-5 h-5" />,
    color: "from-pink-500 to-rose-500",
    sections: [
      {
        title: "Capabilities",
        items: [
          { label: "Tool Registry", desc: "Discoverable tools with JSON Schema inputs" },
          { label: "RAG Query Tool", desc: "Retrieve knowledge via RAG pipeline" },
          { label: "Search Tool", desc: "Cross-collection semantic search" },
          { label: "Graph Query", desc: "Knowledge graph traversal & discovery" },
          { label: "Code Analysis", desc: "Repository structure & file content lookup" },
        ],
      },
      {
        title: "Architecture",
        items: [
          { label: "MCP Server", desc: "FastAPI-based protocol server with session management" },
          { label: "Tool Discovery", desc: "List available tools with typed schemas" },
          { label: "Session Context", desc: "Per-session state & conversation memory" },
        ],
      },
    ],
  },
};

type InfoModalProps = { type: string; onClose: () => void; onSelect?: (item: string, desc: string) => void };

export default function InfoModal({ type, onClose, onSelect }: InfoModalProps) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [onClose]);

  const content = MODAL_CONTENT[type];
  if (!content) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto bg-white rounded-2xl border border-gray-200 shadow-2xl animate-fadeIn"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between p-5 border-b border-gray-200 bg-white rounded-t-2xl">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${content.color} flex items-center justify-center shadow-lg`}>
              {content.icon}
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">{content.title}</h2>
              <p className="text-xs text-gray-600">Click outside or press ESC to close</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100 text-gray-600 hover:text-gray-800 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-6">
          {content.sections.map((section) => (
            <div key={section.title}>
              <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wider mb-3">{section.title}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {section.items.map((item) => (
                  <div
                    key={item.label}
                    onClick={() => onSelect?.(item.label, item.desc)}
                    className="group relative bg-white border border-gray-200 rounded-xl p-3 shadow-sm hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 cursor-pointer"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      {item.icon && <span className="text-blue-600">{item.icon}</span>}
                      <span className="text-sm font-medium text-gray-800">{item.label}</span>
                    </div>
                    <p className="text-xs text-gray-600 leading-relaxed">{item.desc}</p>
                    {onSelect && (
                      <span className="absolute top-2 right-2 text-[9px] text-blue-600/0 group-hover:text-blue-600/70 transition-all duration-200">
                        Ask →
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
