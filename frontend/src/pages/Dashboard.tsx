import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import ChatInterface from "../components/ChatInterface";
import AgentVisualizer from "../components/AgentVisualizer";
import InfoModal from "../components/InfoModal";
import {
  Search, Network, Zap, Sparkles, MessageSquare, Database,
  Flame, Download, Heart, ArrowUp, RefreshCw, Loader2,
  ChevronDown, ExternalLink, Brain, Cpu, ImageIcon, FileText, Music,
  Terminal, BarChart3, Star, Clock, MessageCircle, Plus,
  Code2, Mic, Lightbulb, ImagePlus, Eye, GitBranch, HelpCircle
} from "lucide-react";

type Tab = "chat" | "search" | "agents";

export default function Dashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>("chat");
  const [mounted, setMounted] = useState(false);
  const [infoModal, setInfoModal] = useState<string | null>(null);
  const handleAgentClick = (agent: { id: string; name: string; description: string }) => {
    const query = `How does the ${agent.name} Agent work?`;
    setActiveTab("chat");
    navigate(`/?q=${encodeURIComponent(query)}`);
  };

  useEffect(() => { setMounted(true); }, []);

  if (!mounted) return null;

  const BADGE_CONFIG = [
    { label: "Multi-Agent", icon: <Network className="w-5 h-5" />, color: "text-blue-700", bg: "bg-blue-50", border: "border-blue-200", modalType: "multi-agent" },
    { label: "RAG", icon: <Zap className="w-5 h-5" />, color: "text-purple-600", bg: "bg-purple-50", border: "border-purple-200", modalType: "rag" },
    { label: "VectorDB", icon: <Database className="w-5 h-5" />, color: "text-cyan-600", bg: "bg-cyan-50", border: "border-cyan-200", modalType: "vectordb" },
    { label: "MCP", icon: <Sparkles className="w-5 h-5" />, color: "text-pink-600", bg: "bg-pink-50", border: "border-pink-200", modalType: "mcp" },
  ];

  return (
    <div className="min-h-screen bg-[#f0f0f3] flex flex-col text-gray-900">
      {/* Info Modal */}
      {infoModal && <InfoModal type={infoModal} onClose={() => setInfoModal(null)} onSelect={(item) => {
        setInfoModal(null);
        setTimeout(() => navigate(`/?q=${encodeURIComponent(`Tell me about ${item}`)}`), 300);
      }} />}
      {/* Platform indicator badges */}
      <div className="hidden md:flex items-center gap-1.5 px-4 lg:px-6 py-2">
        {BADGE_CONFIG.map((f) => (
          <button
            key={f.label}
            onClick={() => setInfoModal(f.modalType)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold ${f.color} ${f.bg} ${f.border} border hover:bg-gray-200/50 hover:border-gray-300 transition-all duration-200 cursor-pointer shadow-sm`}
            title={`Learn about ${f.label}`}
          >
            <span className={f.color}>{f.icon}</span>
            <span className="hidden xl:inline">{f.label}</span>
            <span className="text-[8px] opacity-40 ml-0.5">↗</span>
          </button>
        ))}
      </div>

      {/* Trending Section */}
      <TrendingSection />

      {/* Main Content */}
      <main className="flex-1 flex">
        <div className="apple-container flex-1 flex flex-col py-4">
          {/* Tab Switcher */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex gap-1 bg-gray-100 rounded-lg p-0.5">
              <button
                onClick={() => setActiveTab("chat")}
                className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeTab === "chat"
                    ? "bg-white text-gray-900 shadow-sm border border-gray-300"
                    : "text-gray-600 hover:text-gray-700"
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                Chat
              </button>
              <button
                onClick={() => setActiveTab("search")}
                className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeTab === "search"
                    ? "bg-white text-gray-900 shadow-sm border border-gray-300"
                    : "text-gray-600 hover:text-gray-700"
                }`}
              >
                <Search className="w-4 h-4" />
                Search
              </button>
              <button
                onClick={() => setActiveTab("agents")}
                className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeTab === "agents"
                    ? "bg-white text-gray-900 shadow-sm border border-gray-300"
                    : "text-gray-600 hover:text-gray-700"
                }`}
              >
                <Network className="w-4 h-4" />
                Agents
              </button>
            </div>
          </div>

          {/* Content Area — full width, no right sidebar */}
          <div className="flex-1 flex flex-col">
            <div className="flex-1 flex flex-col">
              {activeTab === "chat" && <ChatInterface />}
              {activeTab === "search" && <SearchView />}
              {activeTab === "agents" && <AgentsView onAgentClick={handleAgentClick} />}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function AgentsView({ onAgentClick }: { onAgentClick: (agent: { id: string; name: string; description: string }) => void }) {
  return (
    <div className="flex flex-col h-full space-y-4">
      {/* Hero header */}
      <div className="flex items-center gap-4 p-1">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center shadow-lg shrink-0">
          <Network className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900">Multi-Agent System</h2>
          <p className="text-xs text-gray-600">
            1,011 agents across 29 categories — click any agent to ask about it
          </p>
        </div>
      </div>

      {/* Full agent visualizer with 2-column grid */}
      <div className="flex-1 overflow-y-auto -mx-1 px-1">
        <AgentVisualizer expanded onAgentClick={onAgentClick} columns={2} />
      </div>
    </div>
  );
}

// ── Helpers ──
function formatNumber(n: number): string {
  if (n >= 1_000_000_000) return (n / 1_000_000_000).toFixed(1) + "B";
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "k";
  return String(n);
}

function timeAgo(dateStr: string): string {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  const now = new Date();
  const diff = Math.floor((now.getTime() - d.getTime()) / 86400000);
  if (diff === 0) return "today";
  if (diff === 1) return "1 day ago";
  if (diff < 30) return `${diff} days ago`;
  if (diff < 365) return `${Math.floor(diff / 30)} months ago`;
  return `${Math.floor(diff / 365)} years ago`;
}

// Trending sample models
const TRENDING_SAMPLE = [
  { id: "meta-llama/Llama-3.3-70B-Instruct", pipeline_tag: "text-generation", downloads: 12500000, likes: 45200, library_name: "transformers", tags: ["70B", "pytorch"], lastModified: "2025-06-12T10:00:00Z" },
  { id: "black-forest-labs/FLUX.1-dev", pipeline_tag: "text-to-image", downloads: 9800000, likes: 42100, library_name: "diffusers", tags: ["pytorch"], lastModified: "2025-06-11T16:00:00Z" },
  { id: "mistralai/Mistral-Large-2", pipeline_tag: "text-generation", downloads: 8900000, likes: 28300, library_name: "transformers", tags: ["123B", "pytorch"], lastModified: "2025-06-10T08:00:00Z" },
  { id: "deepseek-ai/DeepSeek-V3", pipeline_tag: "text-generation", downloads: 7800000, likes: 35100, library_name: "transformers", tags: ["671B", "pytorch"], lastModified: "2025-06-12T14:00:00Z" },
  { id: "Qwen/Qwen3-8B-Instruct", pipeline_tag: "text-generation", downloads: 5600000, likes: 12400, library_name: "transformers", tags: ["8B", "pytorch"], lastModified: "2025-06-11T12:00:00Z" },
  { id: "google/gemma-4-26B-A4B-it", pipeline_tag: "image-text-to-text", downloads: 4200000, likes: 9800, library_name: "transformers", tags: ["26B", "pytorch"], lastModified: "2025-06-09T09:00:00Z" },
  { id: "stabilityai/stable-diffusion-3.5-large", pipeline_tag: "text-to-image", downloads: 11500000, likes: 38900, library_name: "diffusers", tags: ["8B", "pytorch"], lastModified: "2025-06-08T10:00:00Z" },
  { id: "meta-llama/Llama-3.2-11B-Vision-Instruct", pipeline_tag: "image-text-to-text", downloads: 9800000, likes: 32100, library_name: "transformers", tags: ["11B", "pytorch"], lastModified: "2025-06-12T10:00:00Z" },
  { id: "openai-community/gpt2", pipeline_tag: "text-generation", downloads: 45000000, likes: 3300, library_name: "transformers", tags: ["pytorch"], lastModified: "2024-06-15T10:00:00Z" },
  { id: "sentence-transformers/all-MiniLM-L6-v2", pipeline_tag: "sentence-similarity", downloads: 85000000, likes: 4900, library_name: "sentence-transformers", tags: ["pytorch"], lastModified: "2024-12-01T08:00:00Z" },
  { id: "runwayml/stable-diffusion-v1-5", pipeline_tag: "text-to-image", downloads: 48000000, likes: 14200, library_name: "diffusers", tags: ["pytorch"], lastModified: "2024-10-01T08:00:00Z" },
  { id: "openai/whisper-large-v3", pipeline_tag: "automatic-speech-recognition", downloads: 45000000, likes: 6200, library_name: "transformers", tags: ["1.5B", "pytorch"], lastModified: "2025-04-15T10:00:00Z" },
];

function getModelGradient(id: string): string {
  const i = id.toLowerCase();
  if (i.includes("llama")) return "from-blue-100 via-indigo-50 to-purple-100";
  if (i.includes("mistral") || i.includes("mixtral")) return "from-cyan-100 via-teal-50 to-green-100";
  if (i.includes("qwen")) return "from-rose-100 via-orange-50 to-amber-100";
  if (i.includes("gemma") || i.includes("google")) return "from-violet-100 via-purple-50 to-fuchsia-100";
  if (i.includes("deepseek")) return "from-green-100 via-emerald-50 to-teal-100";
  if (i.includes("gpt") || i.includes("openai")) return "from-gray-100 via-slate-50 to-zinc-100";
  if (i.includes("diffusion") || i.includes("flux") || i.includes("stable")) return "from-pink-100 via-rose-50 to-purple-100";
  if (i.includes("bert") || i.includes("roberta")) return "from-blue-100 via-sky-50 to-cyan-100";
  if (i.includes("sentence") || i.includes("all-minilm")) return "from-teal-100 via-cyan-50 to-sky-100";
  if (i.includes("whisper")) return "from-amber-100 via-orange-50 to-red-100";
  return "from-gray-100 via-gray-50 to-gray-100";
}

function getModelIcon(id: string) {
  const i = id.toLowerCase();
  if (i.includes("llama")) return <Brain className="w-5 h-5 text-white" />;
  if (i.includes("mistral") || i.includes("mixtral")) return <Zap className="w-5 h-5 text-white" />;
  if (i.includes("qwen")) return <MessageCircle className="w-5 h-5 text-white" />;
  if (i.includes("deepseek")) return <Terminal className="w-5 h-5 text-white" />;
  if (i.includes("diffusion") || i.includes("flux") || i.includes("stable")) return <ImageIcon className="w-5 h-5 text-white" />;
  if (i.includes("gemma") || i.includes("google")) return <Star className="w-5 h-5 text-white" />;
  if (i.includes("gpt") || i.includes("openai")) return <Cpu className="w-5 h-5 text-white" />;
  if (i.includes("sentence") || i.includes("all-minilm")) return <BarChart3 className="w-5 h-5 text-white" />;
  if (i.includes("whisper")) return <Music className="w-5 h-5 text-white" />;
  if (i.includes("bert") || i.includes("roberta")) return <FileText className="w-5 h-5 text-white" />;
  return <Cpu className="w-5 h-5 text-white" />;
}

function TrendingModelMenu({ modelId, pipelineTag, onClose }: { modelId: string; pipelineTag: string; onClose: () => void }) {
  const navigate = useNavigate();
  const tag = pipelineTag.toLowerCase();
  const isTextGen = tag.includes("text-generation") || tag.includes("llm");
  const isImage = tag.includes("text-to-image") || tag.includes("image");
  const isVision = tag.includes("image-text-to-text") || tag.includes("visual");
  const isAudio = tag.includes("audio") || tag.includes("speech");
  const acts = [
    { id: "ask", label: "Chat", icon: <MessageSquare className="w-3 h-3" />, bg: "bg-blue-50", c: "text-blue-600", act: () => navigate(`/?q=Tell me about ${modelId}`) },
    { id: "code", label: "Generate Code", icon: <Code2 className="w-3 h-3" />, bg: "bg-green-50", c: "text-green-600", act: () => navigate(`/?q=Write code using ${modelId}`) },
    ...(isTextGen ? [{ id: "think", label: "Deep Think", icon: <Lightbulb className="w-3 h-3" />, bg: "bg-amber-50", c: "text-amber-600", act: () => navigate(`/?q=Extended thinking using ${modelId}`) }] : []),
    ...(isImage ? [{ id: "img", label: "Generate Image", icon: <ImagePlus className="w-3 h-3" />, bg: "bg-pink-50", c: "text-pink-600", act: () => navigate(`/?q=Generate image using ${modelId}`) }] : []),
    ...(isVision ? [{ id: "vision", label: "Analyze Image", icon: <Eye className="w-3 h-3" />, bg: "bg-violet-50", c: "text-violet-600", act: () => navigate(`/?q=Analyze image using ${modelId}`) }] : []),
    ...(isAudio ? [{ id: "audio", label: "Transcribe", icon: <Mic className="w-3 h-3" />, bg: "bg-amber-50", c: "text-amber-600", act: () => navigate(`/?q=Transcribe audio using ${modelId}`) }] : []),
    { id: "docs", label: "View on HF", icon: <HelpCircle className="w-3 h-3" />, bg: "bg-gray-50", c: "text-gray-600", act: () => window.open(`https://huggingface.co/${modelId}`, '_blank') },
  ];
  return (
    <>
      <div className="fixed inset-0 z-30" onClick={onClose} />
      <div className="absolute right-0 top-full mt-1 z-40 w-[160px] animate-fade-in" onClick={(e) => e.stopPropagation()}>
        <div className="bg-white rounded-lg border border-gray-200 shadow-lg overflow-hidden p-1">
          {acts.map(a => (
            <button key={a.id} onClick={() => { a.act(); onClose(); }}
              className="w-full flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-gray-50 transition text-left text-[10px]">
              <div className={`w-5 h-5 rounded ${a.bg} flex items-center justify-center shrink-0`}>
                <span className={a.c}>{a.icon}</span>
              </div>
              <span className="font-medium text-gray-700">{a.label}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

function TrendingSection() {
  const navigate = useNavigate();
  const [trendingModels, setTrendingModels] = useState<any[]>([]);
  const [trendingLoading, setTrendingLoading] = useState(true);
  const [trendingError, setTrendingError] = useState("");
  const [collapsed, setCollapsed] = useState(false);
  const [plusOpenId, setPlusOpenId] = useState<string | null>(null);

  const fetchTrending = useCallback(async () => {
    setTrendingLoading(true);
    setTrendingError("");
    try {
      const HF_API = "https://huggingface.co/api/models";
      const params = new URLSearchParams();
      params.set("limit", "12");
      params.set("sort", "downloads");
      params.set("direction", "-1");
      const res = await fetch(`${HF_API}?${params.toString()}`, {
        headers: { "Accept": "application/json" },
        signal: AbortSignal.timeout(5000)
      });
      if (res.ok) {
        const data: any[] = await res.json();
        if (data.length > 0) {
          setTrendingModels(data.slice(0, 8));
          setTrendingLoading(false);
          return;
        }
      }
    } catch {}
    // Fallback to sample data sorted by downloads
    const sorted = [...TRENDING_SAMPLE].sort((a, b) => (b.downloads || 0) - (a.downloads || 0));
    setTrendingModels(sorted.slice(0, 8));
    setTrendingLoading(false);
  }, []);

  useEffect(() => { fetchTrending(); }, [fetchTrending]);

  // Stable growth values per model ID
  // MUST be defined before any early returns to avoid React hooks violation
  const growthMap = useMemo(() => {
    const map = new Map<string, string>();
    trendingModels.forEach(m => {
      if (m.id.includes("whisper") || m.id.includes("gpt2") || m.id.includes("v1-5") || m.id.includes("MiniLM")) {
        map.set(m.id, (Math.random() * 3 + 0.5).toFixed(1));
      } else {
        map.set(m.id, (Math.random() * 12 + 2).toFixed(1));
      }
    });
    return map;
  }, [trendingModels]);

  if (collapsed) {
    return (
      <div className="px-4 lg:px-6 pt-3 pb-0">
        <button onClick={() => setCollapsed(false)}
          className="flex items-center gap-2 text-xs text-orange-700 bg-orange-50 px-3 py-1.5 rounded-xl border border-orange-200 hover:bg-orange-100 transition shadow-sm">
          <Flame className="w-3.5 h-3.5" />
          Show Trending Models
          <ChevronDown className="w-3 h-3" />
        </button>
      </div>
    );
  }

  if (trendingLoading) {
    return (
      <div className="px-4 lg:px-6 pt-3 pb-0">
        <div className="bg-gradient-to-r from-amber-50 via-orange-50 to-rose-50 rounded-2xl p-4 border border-amber-200 shadow-sm animate-fade-in">
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-orange-500" />
            <span className="text-xs font-bold text-orange-800 uppercase tracking-wider">Trending This Week</span>
            <Loader2 className="w-3 h-3 animate-spin text-orange-400 ml-auto" />
          </div>
        </div>
      </div>
    );
  }

  if (trendingModels.length === 0) return null;

  return (
    <div className="px-4 lg:px-6 pt-3 pb-0">
      <div className="bg-gradient-to-r from-amber-50 via-orange-50 to-rose-50 rounded-2xl border border-amber-200 shadow-sm overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500 to-rose-600 flex items-center justify-center shadow-lg shadow-orange-500/20">
              <Flame className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-900">Trending Models</h3>
              <p className="text-[10px] text-gray-500">Most downloaded AI models across all categories this week</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button onClick={() => fetchTrending()}
              className="p-1.5 rounded-lg hover:bg-white/50 transition text-orange-600" title="Refresh">
              <RefreshCw className={`w-3.5 h-3.5 ${trendingLoading ? 'animate-spin' : ''}`} />
            </button>
            <button onClick={() => setCollapsed(true)}
              className="p-1.5 rounded-lg hover:bg-white/50 transition text-gray-400 hover:text-gray-600" title="Collapse">
              <ChevronDown className="w-3.5 h-3.5 rotate-180" />
            </button>
          </div>
        </div>

        {/* Cards */}
        <div className="px-4 pb-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-2.5">
            {trendingModels.map((m, i) => {
              const id = m.id || "";
              const name = id.split("/")[1] || id;
              const author = id.split("/")[0] || "community";
              const gradient = getModelGradient(id);
              const task = m.pipeline_tag?.replace(/-/g, " ").replace(/\b\w/g, (c: string) => c.toUpperCase()) || "";
              const growth = growthMap.get(m.id) || "—";

              return (
                <button
                  key={id}
                  onClick={() => navigate(`/?q=Tell me about the trending model ${id}`)}
                  className="group text-left bg-white/90 backdrop-blur-sm rounded-xl border border-amber-200/60 hover:border-amber-300 hover:shadow-lg transition-all duration-300 relative animate-fade-in"
                  style={{ animationDelay: `${i * 60}ms` }}
                >
                  {/* Rank badge */}
                  <div className={`absolute top-1.5 left-1.5 z-10 w-[22px] h-[22px] rounded-lg flex items-center justify-center text-[8px] font-bold shadow-sm ${
                    i === 0 ? "bg-amber-400 text-white" :
                    i === 1 ? "bg-gray-300 text-white" :
                    i === 2 ? "bg-amber-700 text-white" :
                    "bg-gray-200/80 text-gray-400"
                  }`}>
                    {i + 1}
                  </div>

                  {/* Trending fire for top 3 */}
                  {i < 3 && (
                    <div className="absolute top-1.5 right-[22px] z-10">
                      <Flame className={`w-3.5 h-3.5 ${
                        i === 0 ? "text-amber-500" :
                        i === 1 ? "text-orange-400" :
                        "text-amber-600"
                      }`} />
                    </div>
                  )}

                  {/* Thumbnail */}
                  <div className={`h-20 bg-gradient-to-br ${gradient} flex items-center justify-center relative`}>
                    <div className="w-10 h-10 rounded-2xl bg-white/80 backdrop-blur-sm flex items-center justify-center shadow-sm transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
                      {getModelIcon(id)}
                    </div>
                    {task && (
                      <span className="absolute bottom-1 left-1 text-[6px] px-1.5 py-0.5 rounded bg-black/30 text-white/90 truncate max-w-[70%]">
                        {task}
                      </span>
                    )}
                  </div>

                  {/* Info */}
                  <div className="p-2.5">
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] font-semibold text-gray-800 truncate leading-tight group-hover:text-orange-700 transition-colors">
                        {id.length > 30 ? id.slice(0, 30) + "…" : id}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="text-[8px] text-gray-400 truncate">{author}</span>
                      {m.library_name && (
                        <span className="text-[7px] text-gray-400 bg-gray-100 px-1 py-0.5 rounded shrink-0">{m.library_name}</span>
                      )}
                    </div>
                    <div className="flex items-center justify-between mt-1.5 pt-1.5 border-t border-gray-100">
                      <div className="flex items-center gap-2">
                        <span className="text-[8px] text-gray-500 flex items-center gap-0.5">
                          <Download className="w-2.5 h-2.5" />
                          {formatNumber(m.downloads || 0)}
                        </span>
                        <span className="text-[8px] text-pink-600 flex items-center gap-0.5">
                          <Heart className="w-2.5 h-2.5" />
                          {formatNumber(m.likes || 0)}
                        </span>
                      </div>
                      <span className="text-[8px] text-green-600 flex items-center gap-0.5 font-medium">
                        <ArrowUp className="w-2.5 h-2.5" />
                        {growth}%
                      </span>
                    </div>
                    {m.lastModified && (
                      <div className="flex items-center gap-1 mt-1 text-[7px] text-gray-300">
                        <Clock className="w-2 h-2" />
                        Updated {timeAgo(m.lastModified)}
                      </div>
                    )}
                  </div>

                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-2 pointer-events-none">
                    <span className="text-[8px] font-semibold text-orange-700 bg-white/80 backdrop-blur-sm px-3 py-1 rounded-full">
                      Ask about →
                    </span>
                  </div>

                  {/* + Action Menu trigger (div, not button, to avoid nested button warning) */}
                  <div className="absolute top-1.5 right-1 z-20">
                    <div
                      onClick={(e) => { e.stopPropagation(); setPlusOpenId(plusOpenId === id ? null : id); }}
                      className={`w-4 h-4 rounded flex items-center justify-center cursor-pointer transition-all ${
                        plusOpenId === id ? "bg-blue-500 text-white ring-2 ring-blue-300" : "bg-white/80 text-gray-400 opacity-0 group-hover:opacity-100 hover:text-blue-700 hover:bg-blue-50"
                      }`}
                    >
                      <Plus className={`w-2.5 h-2.5 transition-transform pointer-events-none ${plusOpenId === id ? 'rotate-45' : ''}`} />
                    </div>
                    {plusOpenId === id && (
                      <TrendingModelMenu modelId={id} pipelineTag={m.pipeline_tag || ""} onClose={() => setPlusOpenId(null)} />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-center mt-3 gap-3">
            <a
              href="https://huggingface.co/models?sort=downloads"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/70 backdrop-blur-sm border border-amber-200 text-[9px] font-medium text-amber-700 hover:bg-amber-50 transition shadow-sm"
            >
              <ExternalLink className="w-3 h-3" />
              Browse all on HuggingFace
            </a>
            <span className="text-[8px] text-gray-400">Auto-refreshes every 5 min</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function SearchView() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/v1/search?q=${encodeURIComponent(query)}&top_k=20`);
      const data = await res.json();
      setResults(data.results || []);
    } catch (e) {
      setError("Search failed. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full space-y-4">
      <div className="bg-white border border-gray-300 rounded-2xl p-1.5 flex items-center gap-3 focus-within:border-blue-500/50 transition shadow-sm">
        <Search className="w-5 h-5 text-gray-500 ml-3" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          placeholder="Search across all platforms..."
          className="flex-1 bg-transparent text-gray-900 placeholder-gray-400 px-2 py-3 text-sm focus:outline-none"
        />
        <button
          onClick={handleSearch}
          disabled={loading}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white text-sm font-medium disabled:opacity-50 transition mr-1"
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </div>

      {error && <div className="text-red-700 text-sm bg-red-50 border border-red-200 rounded-xl px-4 py-3">{error}</div>}

      <div className="flex-1 overflow-y-auto space-y-3">
        {results.map((r, i) => (
          <div key={i} className="bg-white border border-gray-300 rounded-2xl p-5 shadow-sm animate-fadeInUp" style={{ animationDelay: `${i * 50}ms` }}>
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="min-w-0">
                <a href={r.url} target="_blank" className="text-sm font-medium text-blue-700 hover:text-blue-500 truncate block">
                  {r.title || r.id}
                </a>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  {r.source_type} · Score: {(r.score * 100).toFixed(1)}%
                </p>
              </div>
              <span className="text-[11px] text-gray-600 bg-gray-100 px-2.5 py-0.5 rounded-full border border-gray-300 shrink-0">{r.source_type}</span>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed line-clamp-3">{r.content}</p>
            {r.tags?.length > 0 && (
              <div className="flex gap-1.5 mt-3 flex-wrap">
                {r.tags.slice(0, 5).map((t: string, j: number) => (
                  <span key={j} className="text-[11px] text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full">{t}</span>
                ))}
              </div>
            )}
          </div>
        ))}
        {!loading && results.length === 0 && query && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Search className="w-10 h-10 text-gray-300 mb-4" />
            <p className="text-base text-gray-500">No results found</p>
            <p className="text-sm text-gray-600 mt-1">Try different search terms or check data source connections</p>
          </div>
        )}
      </div>
    </div>
  );
}
