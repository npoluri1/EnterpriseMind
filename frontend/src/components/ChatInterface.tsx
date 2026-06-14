import React, { useState, useRef, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import MessageBubble from "./MessageBubble";
import SourceCard from "./SourceCard";
import InfoModal from "./InfoModal";
import { useChat } from "../hooks/useChat";
import { useModels } from "../hooks/useModels";
import {
  Sparkles, Trash2, Zap, Brain, FileText, Code2,
  Database, Cloud, Server, BarChart3, MessageSquare, Plus, Mic, Volume2,
  ArrowUp, ChevronDown, Cpu, Square, Globe, Lightbulb, Check,
  Shield, Lock, GitBranch, Terminal, Network, BookOpen,
  Users, Settings, Activity, Layers, Map, AlertTriangle, Clock,
  Music, Image as ImageIcon
} from "lucide-react";

const QUERY_CATEGORIES = [
  {
    name: "Infrastructure & Cloud",
    icon: <Cloud className="w-4 h-4" />,
    color: "text-orange-600",
    bgColor: "bg-orange-50",
    borderColor: "border-orange-200",
    queries: [
      { text: "List all AWS resources in production", icon: <Cloud className="w-4 h-4" />, color: "text-orange-600" },
      { text: "What configs are deployed in the SIT environment?", icon: <Server className="w-4 h-4" />, color: "text-green-600" },
      { text: "Show me the Terraform plan for the data-platform project", icon: <Terminal className="w-4 h-4" />, color: "text-indigo-600" },
      { text: "What Kubernetes pods are running in the cluster?", icon: <Server className="w-4 h-4" />, color: "text-sky-600" },
      { text: "Check the health status of all microservices", icon: <Activity className="w-4 h-4" />, color: "text-emerald-600" },
      { text: "What load balancers are configured for the payment service?", icon: <Network className="w-4 h-4" />, color: "text-cyan-600" },
      { text: "List all RDS instances and their backup status", icon: <Database className="w-4 h-4" />, color: "text-blue-600" },
    ]
  },
  {
    name: "Code & Architecture",
    icon: <Code2 className="w-4 h-4" />,
    color: "text-purple-600",
    bgColor: "bg-purple-50",
    borderColor: "border-purple-200",
    queries: [
      { text: "How does the Kafka retry mechanism work?", icon: <Code2 className="w-4 h-4" />, color: "text-purple-600" },
      { text: "What is the architecture of the payment service on Confluence?", icon: <FileText className="w-4 h-4" />, color: "text-blue-700" },
      { text: "Find all GitHub PRs referencing the auth service refactor", icon: <GitBranch className="w-4 h-4" />, color: "text-green-600" },
      { text: "Show me the class diagram for the order processing module", icon: <Map className="w-4 h-4" />, color: "text-violet-600" },
      { text: "What APIs does the user-service expose?", icon: <Network className="w-4 h-4" />, color: "text-indigo-600" },
      { text: "Analyze the code coverage trends for the frontend repo", icon: <BarChart3 className="w-4 h-4" />, color: "text-rose-600" },
    ]
  },
  {
    name: "Databases & Data",
    icon: <Database className="w-4 h-4" />,
    color: "text-cyan-600",
    bgColor: "bg-cyan-50",
    borderColor: "border-cyan-200",
    queries: [
      { text: "Show me the database schema for user_accounts", icon: <Database className="w-4 h-4" />, color: "text-cyan-600" },
      { text: "What tables are in the analytics schema?", icon: <Layers className="w-4 h-4" />, color: "text-teal-600" },
      { text: "Find slow queries in the production database", icon: <Activity className="w-4 h-4" />, color: "text-amber-600" },
      { text: "Show the data lineage for the customer report", icon: <Map className="w-4 h-4" />, color: "text-blue-600" },
      { text: "What CDC pipelines are currently running?", icon: <GitBranch className="w-4 h-4" />, color: "text-emerald-600" },
      { text: "List all materialized views in the warehouse", icon: <Database className="w-4 h-4" />, color: "text-sky-600" },
      { text: "Check data quality scores for the last ETL run", icon: <BarChart3 className="w-4 h-4" />, color: "text-green-600" },
    ]
  },
  {
    name: "Jira & Project Management",
    icon: <BarChart3 className="w-4 h-4" />,
    color: "text-amber-600",
    bgColor: "bg-amber-50",
    borderColor: "border-amber-200",
    queries: [
      { text: "What Jira tickets are open for the auth module?", icon: <BarChart3 className="w-4 h-4" />, color: "text-amber-600" },
      { text: "What's the sprint velocity for the last 3 sprints?", icon: <Activity className="w-4 h-4" />, color: "text-orange-600" },
      { text: "Show all blockers and their assignees", icon: <AlertTriangle className="w-4 h-4" />, color: "text-red-600" },
      { text: "What epics are in the current release?", icon: <Layers className="w-4 h-4" />, color: "text-amber-600" },
      { text: "Cross-reference all Jira tickets linked to payment-module", icon: <GitBranch className="w-4 h-4" />, color: "text-indigo-600" },
      { text: "Find tickets tagged as 'security' in the last quarter", icon: <Shield className="w-4 h-4" />, color: "text-rose-600" },
      { text: "What's the average cycle time for bug fixes?", icon: <Clock className="w-4 h-4" />, color: "text-purple-600" },
    ]
  },
  {
    name: "Documentation & Knowledge",
    icon: <BookOpen className="w-4 h-4" />,
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
    queries: [
      { text: "Find Confluence design docs linked to Jira epic PLAT-789", icon: <FileText className="w-4 h-4" />, color: "text-blue-700" },
      { text: "Show me architecture diagrams from the Confluence space", icon: <Map className="w-4 h-4" />, color: "text-indigo-600" },
      { text: "How do I set up the local development environment?", icon: <Settings className="w-4 h-4" />, color: "text-gray-600" },
      { text: "What onboarding docs exist for new engineers?", icon: <BookOpen className="w-4 h-4" />, color: "text-green-600" },
      { text: "Search the runbook for production incident response", icon: <Terminal className="w-4 h-4" />, color: "text-red-600" },
      { text: "What API documentation has been updated this month?", icon: <FileText className="w-4 h-4" />, color: "text-purple-600" },
    ]
  },
  {
    name: "Security & Compliance",
    icon: <Shield className="w-4 h-4" />,
    color: "text-rose-600",
    bgColor: "bg-rose-50",
    borderColor: "border-rose-200",
    queries: [
      { text: "What IAM policies are attached to the production account?", icon: <Lock className="w-4 h-4" />, color: "text-rose-600" },
      { text: "Show me the vulnerability scan results for the API service", icon: <Shield className="w-4 h-4" />, color: "text-red-600" },
      { text: "Are there any SSL certificates expiring this month?", icon: <FileText className="w-4 h-4" />, color: "text-amber-600" },
      { text: "Compliance check: SOC2 controls for data encryption", icon: <Lock className="w-4 h-4" />, color: "text-emerald-600" },
      { text: "List all security groups with inbound rules from 0.0.0.0/0", icon: <Shield className="w-4 h-4" />, color: "text-orange-600" },
      { text: "What RBAC roles are assigned to the data-platform team?", icon: <Users className="w-4 h-4" />, color: "text-blue-600" },
    ]
  },
];

function CategoryQueryPicker({ onSelect }: { onSelect: (q: string) => void }) {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const category = QUERY_CATEGORIES.find(c => c.name === activeCategory);

  return (
    <div className="w-full max-w-3xl">
      {/* Category pills row */}
      <div className="flex flex-wrap gap-1.5 mb-2">
        {QUERY_CATEGORIES.map((cat) => (
          <button
            key={cat.name}
            onClick={() => setActiveCategory(activeCategory === cat.name ? null : cat.name)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border transition-all duration-200 ${
              activeCategory === cat.name
                ? `${cat.bgColor} ${cat.color} ${cat.borderColor} shadow-sm`
                : "bg-white text-gray-600 border-gray-300 hover:text-gray-900 hover:border-gray-400"
            }`}
          >
            <span className={cat.color}>{cat.icon}</span>
            {cat.name}
          </button>
        ))}
      </div>

      {/* Query cards */}
      {activeCategory && category && (
        <div className="animate-fadeIn space-y-1">
          <div className="flex items-center gap-2 mb-1.5 px-1">
            <span className="text-[10px] font-medium text-gray-600 uppercase tracking-wider">{category.name} Queries</span>
            <div className="h-px flex-1 bg-gray-200" />
            <span className="text-[10px] text-gray-600">{category.queries.length} questions</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {category.queries.map((q, i) => (
              <button
                key={i}
                onClick={() => onSelect(q.text)}
                className="group flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-white hover:bg-gray-50 border border-gray-300 hover:border-gray-300 text-left transition-all duration-200 shadow-sm hover:shadow-md"
              >
                <span className={`p-1.5 rounded-lg bg-gray-100 ${q.color} shrink-0`}>
                  {q.icon}
                </span>
                <span className="text-xs text-gray-600 group-hover:text-gray-900 leading-relaxed line-clamp-2">{q.text}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {!activeCategory && (
        <p className="text-[10px] text-gray-500 text-center mt-2">
          Select a category above to see sample questions for your interests
        </p>
      )}
    </div>
  );
}

const FEATURE_PILLS = [
  { label: "Multi-Agent AI", icon: <Brain className="w-3.5 h-3.5" />, modalType: "multi-agent" },
  { label: "RAG Pipeline", icon: <Zap className="w-3.5 h-3.5" />, modalType: "rag" },
  { label: "Vector Search", icon: <Database className="w-3.5 h-3.5" />, modalType: "vectordb" },
  { label: "MCP Protocol", icon: <MessageSquare className="w-3.5 h-3.5" />, modalType: "mcp" },
  { label: "Model Switcher", icon: <Sparkles className="w-3.5 h-3.5" />, modalType: "" },
];

export default function ChatInterface() {
  const { messages, isLoading, sendMessage, clearMessages } = useChat();
  const { activeModel, activeTier, freeModels, premiumModels, switchToModel, loading: modelsLoading } = useModels();
  const [input, setInput] = useState("");
  const [infoModal, setInfoModal] = useState<string | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const [modelPickerOpen, setModelPickerOpen] = useState(false);
  const [webSearch, setWebSearch] = useState(false);
  const [extendedThinking, setExtendedThinking] = useState(false);
  const [attachMenuOpen, setAttachMenuOpen] = useState(false);
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const [pastedCode, setPastedCode] = useState("");
  const [showCodeInput, setShowCodeInput] = useState(false);

  // Compute available attach options based on active model's capabilities
  const availableAttachOptions = React.useMemo(() => {
    if (!activeModel) return [];
    const options: { id: string; label: string; desc: string; icon: React.ReactNode; bgColor: string; iconColor: string; action: () => void; supports: boolean }[] = [];

    options.push({
      id: "file",
      label: "Upload File",
      desc: "PDF, TXT, CSV, HTML, MD",
      icon: <FileText className="w-4 h-4" />,
      bgColor: "bg-blue-50",
      iconColor: "text-blue-700",
      action: () => fileInputRef.current?.click(),
      supports: !!activeModel.supports_file,
    });

    options.push({
      id: "image",
      label: "Upload Image",
      desc: "PNG, JPG, GIF, WebP",
      icon: <Brain className="w-4 h-4" />,
      bgColor: "bg-purple-50",
      iconColor: "text-purple-700",
      action: () => imageInputRef.current?.click(),
      supports: !!(activeModel.supports_image || activeModel.supports_vision),
    });

    options.push({
      id: "code",
      label: "Paste Code",
      desc: "JavaScript, Python, SQL...",
      icon: <Code2 className="w-4 h-4" />,
      bgColor: "bg-green-50",
      iconColor: "text-green-600",
      action: () => setShowCodeInput(v => !v),
      supports: true,
    });

    if (activeModel.supports_audio) {
      options.push({
        id: "audio",
        label: "Upload Audio",
        desc: "MP3, WAV, OGG",
        icon: <Music className="w-4 h-4" />,
        bgColor: "bg-amber-50",
        iconColor: "text-amber-700",
        action: () => { /* opens audio upload */ },
        supports: true,
      });
    }

    options.push({
      id: "sources",
      label: "Attach Sources",
      desc: "Confluence, Jira, GitHub...",
      icon: <Database className="w-4 h-4" />,
      bgColor: "bg-amber-50",
      iconColor: "text-amber-600",
      action: () => setInfoModal("multi-agent"),
      supports: true,
    });

    return options;
  }, [activeModel]);

  const availableCount = availableAttachOptions.length;

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const modelPickerRef = useRef<HTMLDivElement>(null);
  const attachMenuRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const autoSentRef = useRef(false);

  // Close model picker on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (modelPickerRef.current && !modelPickerRef.current.contains(e.target as Node)) {
        setModelPickerOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Close attach menu on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (attachMenuRef.current && !attachMenuRef.current.contains(e.target as Node)) {
        setAttachMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Auto-send from URL query param
  useEffect(() => {
    const q = searchParams.get("q");
    if (q && !autoSentRef.current && !isLoading) {
      autoSentRef.current = true;
      sendMessage(q);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, sendMessage, isLoading, setSearchParams]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || isLoading) return;
    sendMessage(input.trim());
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleSuggestion = (q: string) => sendMessage(q);

  const getPrecedingUserQuery = (assistantMsgIndex: number): string => {
    for (let i = assistantMsgIndex - 1; i >= 0; i--) {
      if (messages[i].role === "user") return messages[i].content;
    }
    return "";
  };

  const showThinking = isLoading && messages.length > 0 &&
    messages[messages.length - 1].role === "assistant" &&
    messages[messages.length - 1].isStreaming &&
    !messages[messages.length - 1].content;

  return (
    <div className="flex flex-col h-full">
      {/* Info Modal */}
      {infoModal && (
        <InfoModal
          type={infoModal}
          onClose={() => setInfoModal(null)}
          onSelect={(item) => {
            setInfoModal(null);
            setTimeout(() => {
              const query = item.includes("Agent")
                ? `How does the ${item} work?`
                : item.includes("Retrieval") || item.includes("Embedding")
                  ? `Explain the ${item} strategy in the RAG pipeline`
                  : item.includes("Milvus") || item.includes("Vector")
                    ? `How is ${item} configured?`
                    : item.includes("Tool") || item.includes("MCP")
                      ? `List the ${item} capabilities`
                      : `Tell me about ${item}`;
              sendMessage(query);
            }, 300);
          }}
        />
      )}

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto space-y-3 px-1 pb-3 scroll-smooth">
        {messages.length === 0 && !showThinking ? (
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
            <div className="mb-6 relative">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-50 to-purple-50 border border-blue-200 flex items-center justify-center shadow-sm">
                <Brain className="w-8 h-8 text-blue-700" />
              </div>
              <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-green-500 border-2 border-white flex items-center justify-center">
                <Sparkles className="w-2.5 h-2.5 text-white" />
              </div>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">
              Welcome to <span className="gradient-text">EnterpriseMind</span>
            </h1>
            <p className="text-gray-600 text-sm max-w-md mb-6 leading-relaxed">
              Enterprise knowledge intelligence. Ask about documentation, code, infrastructure, tickets, and more.
            </p>

            {/* Feature pills */}
            <div className="flex flex-wrap justify-center gap-2 mb-6">
              {FEATURE_PILLS.map((f) => (
                <button
                  key={f.label}
                  onClick={() => f.modalType ? setInfoModal(f.modalType) : setInfoModal("multi-agent")}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-gray-300 text-xs text-gray-600 hover:text-gray-900 hover:border-blue-300 hover:bg-blue-50/30 transition-all duration-200 cursor-pointer shadow-sm"
                >
                  <span className="text-blue-700">{f.icon}</span>
                  {f.label}
                </button>
              ))}
            </div>

            {/* Category-based query picker */}
            <CategoryQueryPicker onSelect={handleSuggestion} />
          </div>
        ) : (
          <>
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-fadeIn`}>
                <div className={`${msg.role === "user" ? "max-w-[80%]" : "max-w-[92%]"}`}>
                  <MessageBubble message={msg} onRegenerate={() => {
                    const idx = messages.indexOf(msg);
                    const prevQuery = getPrecedingUserQuery(idx);
                    if (prevQuery) sendMessage(prevQuery);
                  }} />
                  {msg.role === "assistant" && msg.sources && msg.sources.length > 0 && !msg.isStreaming && (
                    <div className="mt-2 ml-1 space-y-1">
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="text-[10px] font-medium text-gray-600 uppercase tracking-wider">Sources</span>
                        <div className="h-px flex-1 bg-gray-200" />
                        <span className="text-[10px] text-gray-600">{msg.sources.length} items</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.sources.map((s, i) => (
                          <SourceCard key={i} source={s} />
                        ))}
                      </div>
                    </div>
                  )}
                  {msg.role === "assistant" && msg.crossReferences && msg.crossReferences.length > 0 && !msg.isStreaming && (
                    <div className="mt-3 ml-1 space-y-1">
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="text-[10px] font-medium text-gray-600 uppercase tracking-wider">Cross-references</span>
                        <div className="h-px flex-1 bg-gray-200" />
                        <span className="text-[10px] text-gray-600">{msg.crossReferences.length} found</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.crossReferences.map((cr, i) => (
                          <span key={i} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gray-50 border border-gray-300 text-xs">
                            <span className={`text-[9px] font-semibold px-1 py-0.5 rounded ${
                              cr.type === "jira" ? "bg-amber-50 text-amber-700" :
                              cr.type.includes("github") || cr.type === "gitlab" ? "bg-green-50 text-green-700" :
                              "bg-blue-50 text-blue-700"
                            }`}>{cr.type}</span>
                            <span className="text-gray-600 font-mono text-[11px]">{cr.id}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {showThinking && (
              <div className="flex items-start gap-3 animate-fadeIn pl-11">
                <div className="flex items-center gap-2.5 py-3">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 rounded-full bg-blue-400/60 pulse-dot" />
                    <div className="w-2 h-2 rounded-full bg-purple-400/60 pulse-dot" />
                    <div className="w-2 h-2 rounded-full bg-pink-400/60 pulse-dot" />
                  </div>
                  <span className="text-sm text-gray-600 font-medium">Thinking across knowledge sources...</span>
                </div>
              </div>
            )}
          </>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* ═══════ INPUT AREA ═══════ */}
      <div className="pt-1">
        <div className="max-w-4xl mx-auto">
          <form onSubmit={handleSubmit}>
            <div className="bg-white border border-gray-300 rounded-2xl shadow-sm focus-within:border-blue-500/50 focus-within:shadow-md transition-all duration-200 overflow-visible">
              
              {/* ── Top Row: Model Picker + Clear ── */}
              {!modelsLoading && activeModel && (
                <div className="flex items-center justify-between px-3 pt-2 pb-0.5">
                  {/* Model Picker Dropdown Trigger */}
                  <div ref={modelPickerRef} className="relative">
                    <button
                      type="button"
                      onClick={() => setModelPickerOpen(!modelPickerOpen)}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200/50 border border-gray-300 text-xs text-gray-600 hover:text-gray-900 transition-all group"
                    >
                      <Cpu className={`w-3.5 h-3.5 ${activeTier === "premium" ? "text-pink-500" : "text-green-600"}`} />
                      <span className="font-medium truncate max-w-[130px]">{activeModel.name}</span>
                      <span className={`text-[9px] font-semibold px-1.5 py-0.5 rounded ${
                        activeTier === "premium" ? "bg-pink-50 text-pink-700" : "bg-green-50 text-green-700"
                      }`}>{activeTier === "premium" ? "Premium" : "Free"}</span>
                      <ChevronDown className={`w-3 h-3 text-gray-600 transition-transform duration-200 ${modelPickerOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {/* Model Dropdown */}
                    {modelPickerOpen && (
                      <div className="absolute bottom-full mb-2 left-0 w-[340px] z-50 animate-fadeIn">
                        <div className="bg-white rounded-xl border border-gray-300 shadow-2xl overflow-hidden max-h-[400px] overflow-y-auto">
                          {/* Free Section */}
                          {freeModels.length > 0 && (
                            <div className="p-2">
                              <div className="flex items-center gap-1.5 px-2 py-1.5">
                                <Sparkles className="w-3 h-3 text-green-600" />
                                <span className="text-[10px] font-semibold text-green-700 uppercase tracking-wider">Free Models</span>
                                <span className="text-[9px] text-gray-600 ml-auto">{freeModels.length}</span>
                              </div>
                              {freeModels.map((m) => {
                                const isActive = activeModel?.id === m.id;
                                return (
                                  <button
                                    key={m.id}
                                    type="button"
                                    onClick={() => { switchToModel(m.id); setModelPickerOpen(false); }}
                                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-all ${
                                      isActive ? "bg-green-50 border border-green-200" : "hover:bg-gray-50 border border-transparent"
                                    }`}
                                  >
                                    <Cpu className={`w-3.5 h-3.5 shrink-0 ${isActive ? "text-green-600" : "text-gray-600"}`} />
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center gap-1.5">
                                        <span className={`text-xs font-medium truncate ${isActive ? "text-green-800" : "text-gray-700"}`}>{m.name}</span>
                                        <span className="text-[8px] text-gray-600 bg-gray-100 px-1 rounded">{m.provider}</span>
                                      </div>
                                      <div className="text-[9px] text-gray-600 truncate">{m.description}</div>
                                    </div>
                                    {isActive && <Check className="w-3 h-3 text-green-600 shrink-0" />}
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          {/* Divider */}
                          <div className="h-px bg-gray-200 mx-3" />

                          {/* Premium Section */}
                          {premiumModels.length > 0 && (
                            <div className="p-2">
                              <div className="flex items-center gap-1.5 px-2 py-1.5">
                                <Sparkles className="w-3 h-3 text-pink-500" />
                                <span className="text-[10px] font-semibold text-pink-700 uppercase tracking-wider">Premium Models</span>
                                <span className="text-[9px] text-gray-600 ml-auto">{premiumModels.length}</span>
                              </div>
                              <div className="max-h-[240px] overflow-y-auto space-y-0.5">
                                {premiumModels.slice(0, 20).map((m) => {
                                  const isActive = activeModel?.id === m.id;
                                  return (
                                    <button
                                      key={m.id}
                                      type="button"
                                      onClick={() => { switchToModel(m.id); setModelPickerOpen(false); }}
                                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-all ${
                                        isActive ? "bg-pink-50 border border-pink-200" : "hover:bg-gray-50 border border-transparent"
                                      }`}
                                    >
                                      <Cpu className={`w-3.5 h-3.5 shrink-0 ${isActive ? "text-pink-500" : "text-gray-600"}`} />
                                      <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-1.5">
                                          <span className={`text-xs font-medium truncate ${isActive ? "text-pink-800" : "text-gray-700"}`}>{m.name}</span>
                                          <span className="text-[8px] text-gray-600 bg-gray-100 px-1 rounded">{m.provider}</span>
                                        </div>
                                        <div className="text-[9px] text-gray-600 truncate">{m.description}</div>
                                      </div>
                                      {m.cost_per_1k_input > 0 && (
                                        <span className="text-[9px] text-amber-600/60 shrink-0">${m.cost_per_1k_input.toFixed(4)}/1k</span>
                                      )}
                                      {isActive && <Check className="w-3 h-3 text-pink-500 shrink-0" />}
                                    </button>
                                  );
                                })}
                                {premiumModels.length > 20 && (
                                  <div className="text-center text-[9px] text-gray-600 py-2">+{premiumModels.length - 20} more models</div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={clearMessages}
                    className="text-[10px] text-gray-600 hover:text-gray-700 px-2 py-1 rounded-lg hover:bg-gray-100 transition"
                  >
                    <Trash2 className="w-3 h-3 inline mr-1" />
                    Clear
                  </button>
                </div>
              )}

              {/* ── Attached files chips ── */}
              {attachedFiles.length > 0 && (
                <div className="flex flex-wrap gap-1.5 px-3 pt-1.5 pb-0.5">
                  {attachedFiles.map((file, i) => (
                    <span key={i} className="flex items-center gap-1 px-2 py-1 rounded-full bg-blue-50 border border-blue-200 text-[10px] text-blue-700">
                      <FileText className="w-2.5 h-2.5" />
                      <span className="max-w-[100px] truncate">{file.name}</span>
                      <button
                        type="button"
                        onClick={() => setAttachedFiles(prev => prev.filter((_, j) => j !== i))}
                        className="ml-0.5 hover:text-gray-900 transition"
                      >×</button>
                    </span>
                  ))}
                </div>
              )}

              {/* ── Code input area ── */}
              {showCodeInput && (
                <div className="px-3 pt-1 pb-1">
                  <div className="bg-gray-50 rounded-xl border border-gray-300 overflow-hidden">
                    <div className="flex items-center justify-between px-3 py-1.5 bg-gray-100">
                      <span className="text-[9px] text-gray-600 font-mono">Paste your code below</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => { setPastedCode(""); setShowCodeInput(false); }}
                          className="text-[9px] text-gray-600 hover:text-gray-700 px-1.5 py-0.5 rounded hover:bg-gray-200/50 transition"
                        >Cancel</button>
                        {pastedCode.trim() && (
                          <span className="text-[9px] text-green-600">✓ ready</span>
                        )}
                      </div>
                    </div>
                    <textarea
                      value={pastedCode}
                      onChange={(e) => setPastedCode(e.target.value)}
                      placeholder="Paste or type code here..."
                      rows={3}
                      className="w-full bg-transparent text-gray-700 placeholder-gray-400 px-3 py-2 text-xs font-mono resize-none focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* ── Input Row ── */}
              <div className="flex items-end gap-1 px-3 pb-1">
                {/* + Attach Menu — Dynamic based on model capabilities */}
                <div ref={attachMenuRef} className="relative shrink-0">
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setAttachMenuOpen(!attachMenuOpen); }}
                    className={`p-2 rounded-lg transition shrink-0 relative ${
                      attachMenuOpen
                        ? "bg-blue-50 text-blue-700 ring-2 ring-blue-200"
                        : "text-gray-600 hover:text-gray-700 hover:bg-gray-100"
                    }`}
                    title={`${availableCount} options available`}
                  >
                    <Plus className="w-5 h-5" />
                    {/* Capability count badge */}
                    <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-blue-500 border-[1.5px] border-white flex items-center justify-center">
                      <span className="text-[6px] font-bold text-white">{availableCount}</span>
                    </span>
                  </button>

                  {attachMenuOpen && (
                    <div className="absolute bottom-full mb-2 left-0 w-[260px] z-50 animate-fadeIn">
                      <div className="bg-white rounded-xl border border-gray-300 shadow-2xl overflow-hidden p-1.5">
                        {/* Header with model name */}
                        <div className="px-3 py-2 mb-1 border-b border-gray-200">
                          <div className="flex items-center gap-2">
                            <Cpu className={`w-3.5 h-3.5 ${activeTier === "premium" ? "text-pink-500" : "text-green-600"}`} />
                            <span className="text-[10px] font-semibold text-gray-700">{activeModel?.name || "Model"}</span>
                            <span className="text-[8px] text-gray-400 ml-auto">{availableCount} options</span>
                          </div>
                          {/* Capability chips */}
                          <div className="flex gap-1 mt-1.5">
                            {activeModel?.supports_file && <span className="text-[8px] px-1 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">📄 File</span>}
                            {activeModel?.supports_image && <span className="text-[8px] px-1 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">🖼️ Image</span>}
                            {activeModel?.supports_vision && <span className="text-[8px] px-1 py-0.5 rounded bg-violet-50 text-violet-700 border border-violet-200">👁️ Vision</span>}
                            {activeModel?.supports_audio && <span className="text-[8px] px-1 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">🎵 Audio</span>}
                            {activeModel?.supports_tools && <span className="text-[8px] px-1 py-0.5 rounded bg-green-50 text-green-700 border border-green-200">🔧 Tools</span>}
                          </div>
                        </div>

                        {availableAttachOptions.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => { if (opt.supports) opt.action(); }}
                            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg transition text-left ${
                              opt.supports
                                ? "hover:bg-gray-50"
                                : "opacity-50 cursor-not-allowed"
                            }`}
                            title={opt.supports ? opt.label : `${opt.label} — not supported by ${activeModel?.name}`}
                          >
                            <div className={`w-8 h-8 rounded-lg ${opt.bgColor} flex items-center justify-center`}>
                              <span className={opt.iconColor}>{opt.icon}</span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="text-xs font-medium text-gray-700 flex items-center gap-1">
                                {opt.label}
                                {!opt.supports && (
                                  <span className="text-[8px] text-gray-400 bg-gray-100 px-1 py-0.5 rounded">unavailable</span>
                                )}
                              </div>
                              <div className="text-[9px] text-gray-600">
                                {opt.desc}
                                {opt.supports && (
                                  <span className="text-green-500 ml-1">✓</span>
                                )}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Hidden file inputs */}
                  <input ref={fileInputRef} type="file" multiple className="hidden" accept=".pdf,.txt,.csv,.html,.md,.json,.xml,.yaml,.yml,.log,.cfg,.ini,.toml"
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      if (files.length > 0) {
                        setAttachedFiles(prev => [...prev, ...files]);
                      }
                    }} />
                  <input ref={imageInputRef} type="file" multiple className="hidden" accept="image/*"
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      if (files.length > 0) {
                        setAttachedFiles(prev => [...prev, ...files]);
                      }
                    }} />
                </div>

                {/* Textarea */}
                <div className="flex-1 min-w-0">
                  <textarea
                    ref={inputRef as any}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Message your assistant..."
                    disabled={isLoading}
                    rows={1}
                    className="w-full bg-transparent text-gray-900 placeholder-gray-400 px-1 py-3 text-sm resize-none focus:outline-none min-h-[44px] max-h-[120px] disabled:opacity-50"
                    onInput={(e) => {
                      const target = e.target as HTMLTextAreaElement;
                      target.style.height = "auto";
                      target.style.height = Math.min(target.scrollHeight, 120) + "px";
                    }}
                  />
                </div>
              </div>

              {/* ── Bottom Toolbar ── */}
              <div className="flex items-center justify-between px-3 pb-2.5">
                {/* Left: Tool toggles + Model Capability Badges */}
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    className={`p-1.5 rounded-lg text-xs transition-all ${
                      webSearch ? "bg-blue-50 text-blue-700 shadow-sm" : "text-gray-600 hover:text-gray-700 hover:bg-gray-100"
                    }`}
                    onClick={() => setWebSearch(!webSearch)}
                    title="Web search"
                  >
                    <Globe className="w-4 h-4" />
                  </button>
                  {webSearch && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 animate-fadeIn">
                      Web
                    </span>
                  )}
                  <button
                    type="button"
                    className={`p-1.5 rounded-lg text-xs transition-all ${
                      extendedThinking ? "bg-purple-50 text-purple-600 shadow-sm" : "text-gray-600 hover:text-gray-700 hover:bg-gray-100"
                    }`}
                    onClick={() => setExtendedThinking(!extendedThinking)}
                    title="Extended thinking"
                  >
                    <Lightbulb className="w-4 h-4" />
                  </button>
                  {extendedThinking && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200 animate-fadeIn">
                      Deep
                    </span>
                  )}

                  <div className="w-px h-5 bg-gray-200 mx-1" />

                  {/* Model capability badges — dynamic based on activeModel */}
                  {activeModel?.supports_file && (
                    <span className="hidden sm:inline-flex items-center gap-0.5 text-[8px] px-1.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200" title="Supports file upload">
                      <FileText className="w-2.5 h-2.5" /> File
                    </span>
                  )}
                  {activeModel?.supports_image && (
                    <span className="hidden sm:inline-flex items-center gap-0.5 text-[8px] px-1.5 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200" title="Supports image upload">
                      <ImageIcon className="w-2.5 h-2.5" /> {activeModel?.supports_vision ? "Vision" : "Image"}
                    </span>
                  )}
                  {activeModel?.supports_audio && (
                    <span className="hidden sm:inline-flex items-center gap-0.5 text-[8px] px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200" title="Supports audio input">
                      <Music className="w-2.5 h-2.5" /> Audio
                    </span>
                  )}
                  {activeModel?.supports_tools && (
                    <span className="hidden sm:inline-flex items-center gap-0.5 text-[8px] px-1.5 py-0.5 rounded-full bg-green-50 text-green-700 border border-green-200" title="Supports tool use">
                      <Zap className="w-2.5 h-2.5" /> Tools
                    </span>
                  )}
                </div>

                {/* Right: Mic + Speaker + Send */}
                <div className="flex items-center gap-1">
                  <button type="button" className="p-1.5 rounded-lg text-gray-600 hover:text-gray-700 hover:bg-gray-100 transition hidden sm:block" title="Voice input">
                    <Mic className="w-4 h-4" />
                  </button>
                  <button type="button" className="p-1.5 rounded-lg text-gray-600 hover:text-gray-700 hover:bg-gray-100 transition hidden sm:block" title="Text to speech">
                    <Volume2 className="w-4 h-4" />
                  </button>
                  {/* Circular Send Button */}
                  <button
                    type="submit"
                    disabled={!input.trim() || isLoading}
                    className="w-9 h-9 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200 active:scale-90 shadow-lg shadow-blue-600/10 flex items-center justify-center"
                    title={isLoading ? "Stop" : "Send message"}
                  >
                    {isLoading ? (
                      <Square className="w-4 h-4" />
                    ) : (
                      <ArrowUp className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </form>
          {/* Footer hint */}
          <div className="flex items-center justify-between mt-1.5 px-1">
            <p className="text-[10px] text-gray-600">Powered by AI · Responses based on connected knowledge sources</p>
            {input.trim().length > 0 && !isLoading && (
              <span className="text-[10px] text-gray-600 hidden sm:block">↵ Send · Shift+↵ New line</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
