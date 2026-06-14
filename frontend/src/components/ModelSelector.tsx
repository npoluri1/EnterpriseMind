import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useModels } from "../hooks/useModels";
import { Sparkles, Cpu, DollarSign, Check, ChevronDown, Zap, Brain, Globe, Cloud, Server, Bot, Monitor, Star, Eye, Hexagon, Shield, Fingerprint, Telescope, Laptop, Binary, Infinity, CircuitBoard, Gamepad2, Atom, Pyramid, Microscope, Satellite, Puzzle, Edit3, Rocket, Droplets, Smartphone, FileText, Heart, Download, Loader2, Search, X, MessageSquare, Music, BarChart3, BookOpen, Image as ImageIcon, Clock, Hash, RefreshCw, Activity, TrendingUp } from "lucide-react";

const HF_API = "https://huggingface.co/api/models";

function formatNumber(n: number): string {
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

// Expanded HF task categories — 52 real HuggingFace tasks across 7 domains
const HF_TASK_DOMAINS = [
  { name: "Multimodal", color: "text-fuchsia-600", bgColor: "bg-fuchsia-50", borderColor: "border-fuchsia-200", icon: <Activity className="w-3 h-3" />, tasks: ["Any-to-Any","Image-Text-to-Text","Image-Text-to-Image","Image-Text-to-Video","Visual Question Answering","Document Question Answering","Video-Text-to-Text","Visual Document Retrieval"] },
  { name: "Computer Vision", color: "text-purple-600", bgColor: "bg-purple-50", borderColor: "border-purple-200", icon: <Eye className="w-3 h-3" />, tasks: ["Image Classification","Object Detection","Image Segmentation","Text-to-Image","Image-to-Text","Image-to-Image","Image-to-Video","Depth Estimation","Unconditional Image Gen","Video Classification","Text-to-Video","Zero-Shot Image Classif","Mask Generation","Keypoint Detection","Text-to-3D","Image-to-3D","Image Feature Extraction","Video-to-Video","Zero-Shot Object Detect"] },
  { name: "NLP", color: "text-blue-600", bgColor: "bg-blue-50", borderColor: "border-blue-200", icon: <MessageSquare className="w-3 h-3" />, tasks: ["Text Generation","Fill-Mask","Text Classification","Token Classification","Question Answering","Translation","Summarization","Feature Extraction","Sentence Similarity","Text Ranking","Zero-Shot Classification","Table Question Answering"] },
  { name: "Audio & Speech", color: "text-amber-600", bgColor: "bg-amber-50", borderColor: "border-amber-200", icon: <Music className="w-3 h-3" />, tasks: ["Text-to-Speech","Text-to-Audio","Automatic Speech Recog","Audio-to-Audio","Audio Classification","Voice Activity Detection"] },
  { name: "Tabular & Forecasting", color: "text-cyan-600", bgColor: "bg-cyan-50", borderColor: "border-cyan-200", icon: <TrendingUp className="w-3 h-3" />, tasks: ["Tabular Classification","Tabular Regression","Time Series Forecasting"] },
  { name: "RL / Robotics", color: "text-green-600", bgColor: "bg-green-50", borderColor: "border-green-200", icon: <Brain className="w-3 h-3" />, tasks: ["Reinforcement Learning","Robotics","Graph Machine Learning"] },
];

// Pipeline tag lookup for mapping category names to HF API pipeline tags
function getPipelineTag(task: string): string {
  const map: Record<string, string> = {
    "any-to-any": "any-to-any", "image-text-to-text": "image-text-to-text", "image-text-to-image": "image-text-to-image",
    "image-text-to-video": "image-text-to-video", "visual question answering": "visual-question-answering",
    "document question answering": "document-question-answering", "video-text-to-text": "video-text-to-text",
    "visual document retrieval": "visual-document-retrieval",
    "image classification": "image-classification", "object detection": "object-detection",
    "image segmentation": "image-segmentation", "text-to-image": "text-to-image", "image-to-text": "image-to-text",
    "image-to-image": "image-to-image", "image-to-video": "image-to-video", "depth estimation": "depth-estimation",
    "unconditional image gen": "unconditional-image-generation", "video classification": "video-classification",
    "text-to-video": "text-to-video", "zero-shot image classif": "zero-shot-image-classification",
    "mask generation": "mask-generation", "keypoint detection": "keypoint-detection",
    "text-to-3d": "text-to-3d", "image-to-3d": "image-to-3d", "image feature extraction": "image-feature-extraction",
    "video-to-video": "video-to-video", "zero-shot object detect": "zero-shot-object-detection",
    "text generation": "text-generation", "fill-mask": "fill-mask", "text classification": "text-classification",
    "token classification": "token-classification", "question answering": "question-answering",
    "translation": "translation", "summarization": "summarization", "feature extraction": "feature-extraction",
    "sentence similarity": "sentence-similarity", "text ranking": "text-ranking",
    "zero-shot classification": "zero-shot-classification", "table question answering": "table-question-answering",
    "text-to-speech": "text-to-speech", "text-to-audio": "text-to-audio",
    "automatic speech recog": "automatic-speech-recognition", "audio-to-audio": "audio-to-audio",
    "audio classification": "audio-classification", "voice activity detection": "voice-activity-detection",
    "tabular classification": "tabular-classification", "tabular regression": "tabular-regression",
    "time series forecasting": "time-series-forecasting",
    "reinforcement learning": "reinforcement-learning", "robotics": "robotics",
    "graph machine learning": "graph-ml",
  };
  return map[task.toLowerCase()] || task.toLowerCase().replace(/\s+/g, "-");
}

// Check if a model belongs to a category
function modelMatchesCategory(m: any, catTasks: string[]): boolean {
  const tag = (m.pipeline_tag || "").toLowerCase();
  return catTasks.some(task => {
    const pipelineTag = getPipelineTag(task);
    return tag === pipelineTag || tag.includes(pipelineTag);
  });
}

const PROVIDER_ICONS: Record<string, React.ReactNode> = {
  openai: <Zap className="w-3.5 h-3.5" />,
  anthropic: <Brain className="w-3.5 h-3.5" />,
  google: <Globe className="w-3.5 h-3.5" />,
  groq: <Zap className="w-3.5 h-3.5" />,
  ollama: <Bot className="w-3.5 h-3.5" />,
  bedrock: <Cloud className="w-3.5 h-3.5" />,
  together: <Server className="w-3.5 h-3.5" />,
  huggingface: <Monitor className="w-3.5 h-3.5" />,
  deepseek: <Cpu className="w-3.5 h-3.5" />,
  mistral: <Brain className="w-3.5 h-3.5" />,
  cohere: <Globe className="w-3.5 h-3.5" />,
  xai: <Atom className="w-3.5 h-3.5" />,
  perplexity: <Telescope className="w-3.5 h-3.5" />,
  amazon: <Cloud className="w-3.5 h-3.5" />,
  microsoft: <Monitor className="w-3.5 h-3.5" />,
  bytedance: <CircuitBoard className="w-3.5 h-3.5" />,
  nvidia: <Hexagon className="w-3.5 h-3.5" />,
  meta: <Infinity className="w-3.5 h-3.5" />,
  qwen: <Binary className="w-3.5 h-3.5" />,
  minimax: <Pyramid className="w-3.5 h-3.5" />,
  nous: <Brain className="w-3.5 h-3.5" />,
  writer: <Edit3 className="w-3.5 h-3.5" />,
  ai21: <Cpu className="w-3.5 h-3.5" />,
  baidu: <Satellite className="w-3.5 h-3.5" />,
  tencent: <Satellite className="w-3.5 h-3.5" />,
  ibm: <Shield className="w-3.5 h-3.5" />,
  moonshot: <Rocket className="w-3.5 h-3.5" />,
  upstage: <Star className="w-3.5 h-3.5" />,
  liquidai: <Droplets className="w-3.5 h-3.5" />,
  reka: <Eye className="w-3.5 h-3.5" />,
  zai: <Zap className="w-3.5 h-3.5" />,
  stepfun: <Gamepad2 className="w-3.5 h-3.5" />,
  morph: <Atom className="w-3.5 h-3.5" />,
  aionlabs: <Microscope className="w-3.5 h-3.5" />,
  xiaomi: <Smartphone className="w-3.5 h-3.5" />,
  liang: <Binary className="w-3.5 h-3.5" />,
};

const PROVIDER_COLORS: Record<string, string> = {
  openai: "text-green-600 bg-green-50 border-green-200",
  anthropic: "text-orange-600 bg-orange-50 border-orange-200",
  google: "text-blue-600 bg-blue-50 border-blue-200",
  groq: "text-purple-600 bg-purple-50 border-purple-200",
  ollama: "text-cyan-600 bg-cyan-50 border-cyan-200",
  bedrock: "text-amber-600 bg-amber-50 border-amber-200",
  together: "text-indigo-600 bg-indigo-50 border-indigo-200",
  huggingface: "text-yellow-600 bg-yellow-50 border-yellow-200",
  deepseek: "text-blue-600 bg-blue-50 border-blue-200",
  mistral: "text-violet-600 bg-violet-50 border-violet-200",
  cohere: "text-teal-600 bg-teal-50 border-teal-200",
  xai: "text-gray-600 bg-gray-100 border-gray-300",
  perplexity: "text-emerald-600 bg-emerald-50 border-emerald-200",
  amazon: "text-orange-600 bg-orange-50 border-orange-200",
  microsoft: "text-blue-600 bg-blue-50 border-blue-200",
  bytedance: "text-red-600 bg-red-50 border-red-200",
  nvidia: "text-green-600 bg-green-50 border-green-200",
  meta: "text-blue-600 bg-blue-50 border-blue-200",
  qwen: "text-rose-600 bg-rose-50 border-rose-200",
  minimax: "text-amber-600 bg-amber-50 border-amber-200",
  nous: "text-pink-600 bg-pink-50 border-pink-200",
  writer: "text-fuchsia-600 bg-fuchsia-50 border-fuchsia-200",
  ai21: "text-sky-600 bg-sky-50 border-sky-200",
  baidu: "text-blue-600 bg-blue-50 border-blue-200",
  tencent: "text-cyan-600 bg-cyan-50 border-cyan-200",
  ibm: "text-indigo-600 bg-indigo-50 border-indigo-200",
  moonshot: "text-purple-600 bg-purple-50 border-purple-200",
  upstage: "text-yellow-600 bg-yellow-50 border-yellow-200",
  liquidai: "text-cyan-600 bg-cyan-50 border-cyan-200",
  reka: "text-teal-600 bg-teal-50 border-teal-200",
  zai: "text-gray-600 bg-gray-100 border-gray-300",
  stepfun: "text-orange-600 bg-orange-50 border-orange-200",
  morph: "text-violet-600 bg-violet-50 border-violet-200",
  aionlabs: "text-lime-600 bg-lime-50 border-lime-200",
  xiaomi: "text-orange-600 bg-orange-50 border-orange-200",
  liang: "text-rose-600 bg-rose-50 border-rose-200",
};

type CapKey = "image" | "file" | "audio" | "video";
type TabType = "free" | "premium" | "hub";

export default function ModelSelector() {
  const navigate = useNavigate();
  const { activeModel, activeTier, freeModels, premiumModels, switchToModel, switchToTier, loading } = useModels();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<TabType>("free");
  const [capFilter, setCapFilter] = useState<CapKey | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  // HuggingFace models state
  const [hfModels, setHfModels] = useState<any[]>([]);
  const [hfLoading, setHfLoading] = useState(false);
  const [hfLoadingMore, setHfLoadingMore] = useState(false);
  const [hfExpandedCategory, setHfExpandedCategory] = useState<string>("Text Generation");
  const [hfSearch, setHfSearch] = useState("");
  const [hfHasMore, setHfHasMore] = useState(true);
  const PAGE_SIZE = 100;

  const fetchHfModels = useCallback(async (append: boolean = false) => {
    if (append) {
      setHfLoadingMore(true);
    } else {
      setHfLoading(true);
    }
    try {
      const params = new URLSearchParams();
      params.set("limit", String(PAGE_SIZE));
      // Offset from current model count — no page state needed
      if (append) params.set("offset", String(hfModels.length));
      params.set("sort", "downloads");
      params.set("direction", "-1");
      const url = `${HF_API}?${params.toString()}`;
      const res = await fetch(url, { headers: { "Accept": "application/json" } });
      if (res.ok) {
        const data: any[] = await res.json();
        if (append) {
          setHfModels(prev => [...prev, ...(data || [])]);
        } else {
          setHfModels(data || []);
        }
        setHfHasMore(data.length >= PAGE_SIZE);
      }
    } catch {}
    if (append) {
      setHfLoadingMore(false);
    } else {
      setHfLoading(false);
    }
  }, [hfModels.length]);

  const loadMore = useCallback(() => {
    fetchHfModels(true);
  }, [fetchHfModels]);

  // Fetch HF models when hub tab opens
  useEffect(() => {
    if (open && tab === "hub" && hfModels.length === 0 && !hfLoading) {
      fetchHfModels(false);
    }
  }, [open, tab, hfModels.length, hfLoading, fetchHfModels]);



  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  if (loading || !activeModel) {
    return (              <div className="h-9 w-48 rounded-xl bg-gray-100 border border-gray-200 shimmer" />
    );
  }

  let models = tab === "free" ? freeModels : premiumModels;
  if (capFilter && tab !== "hub") {
    models = models.filter((m) => m[`supports_${capFilter}` as keyof typeof m]);
  }
  const icon = PROVIDER_ICONS[activeModel.provider] || <Cpu className="w-3.5 h-3.5" />;    const providerColor = PROVIDER_COLORS[activeModel.provider] || "text-gray-600 bg-gray-100 border-gray-200";

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl border shadow-sm transition-all duration-200 ${
          activeTier === "premium"
            ? "border-pink-500/20 bg-pink-500/5 hover:bg-pink-500/10"
            : "border-gray-200 bg-gray-100 hover:bg-gray-200/50"
        }`}
      >
        <div className={`p-1 rounded-lg ${providerColor}`}>
          {icon}
        </div>
        <div className="text-left min-w-0">
          <div className="text-xs font-medium text-gray-900 truncate max-w-[120px]">
            {activeModel.name}
          </div>
          <div className="flex items-center gap-1.5">
            <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${
              activeTier === "premium"
                ? "bg-pink-50 text-pink-700"
                : "bg-green-50 text-green-700"
            }`}>
              {activeTier === "premium" ? "PREMIUM" : "FREE"}
            </span>
            {activeModel.cost_per_1k_input > 0 && (
              <span className="text-[10px] text-gray-600">
                ${activeModel.cost_per_1k_input.toFixed(4)}/1k
              </span>
            )}
          </div>
        </div>
        <ChevronDown className={`w-3.5 h-3.5 text-gray-500 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-[520px] z-50 animate-fadeIn">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-2xl overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-gray-600" />
                  <span className="text-sm font-semibold text-gray-900">AI Model</span>
                </div>
                <div className="flex gap-1 bg-gray-100 rounded-lg p-0.5">
                  <button
                    onClick={() => { setTab("free"); switchToTier("free"); }}
                    className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                      tab === "free"
                        ? "bg-green-100 text-green-700 shadow-[0_0_10px_-3px_rgba(34,197,94,0.3)] border border-green-300"
                        : "text-gray-600 hover:text-gray-700 border border-transparent"
                    }`}
                  >
                    <Sparkles className="w-3 h-3 inline mr-1" />
                    Free
                    <span className="ml-1 text-[9px] opacity-60">({freeModels.length})</span>
                  </button>
                  <button
                    onClick={() => { setTab("premium"); switchToTier("premium"); }}
                    className={`px-3 py-1 rounded-md text-xs font-medium transition ${
                      tab === "premium"
                        ? "bg-pink-100 text-pink-700 border border-pink-300"
                        : "text-gray-600 hover:text-gray-700 border border-transparent"
                    }`}
                  >
                    <Star className="w-3 h-3 inline mr-1" />
                    Premium
                    <span className="ml-1 text-[9px] opacity-60">({premiumModels.length})</span>
                  </button>
                  <button
                    onClick={() => { setTab("hub"); }}
                    className={`px-3 py-1 rounded-md text-xs font-medium transition ${
                      tab === "hub"
                        ? "bg-yellow-100 text-yellow-700 border border-yellow-300"
                        : "text-gray-600 hover:text-gray-700 border border-transparent"
                    }`}
                  >
                    <Heart className="w-3 h-3 inline mr-1" />
                    Hub
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                {tab === "hub" ? <Heart className="w-3 h-3" /> : <DollarSign className="w-3 h-3" />}
                {tab === "free"
                  ? "Free models — no API key needed for local models"
                  : tab === "premium"
                  ? "Premium models — require API keys, best performance"
                  : "HuggingFace Hub models — browse by task category"}
                {/* Hub load count badge */}
                {tab === "hub" && hfModels.length > 0 && !hfLoading && (
                  <span className="ml-auto flex items-center gap-2">
                    <span className="text-[9px] text-gray-400 flex items-center gap-1">
                      <span className="font-semibold text-gray-600">{hfModels.length}</span>
                      models loaded
                    </span>
                    {hfHasMore && (
                      <button
                        onClick={loadMore}
                        className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-yellow-50 text-yellow-700 border border-yellow-200 text-[9px] hover:bg-yellow-100 transition"
                      >
                        <RefreshCw className="w-2.5 h-2.5" />
                        <span className="font-medium">Load more</span>
                        <span className="text-[8px] bg-yellow-200/50 px-1 py-0.5 rounded-full font-mono">+{PAGE_SIZE}</span>
                      </button>
                    )}
                  </span>
                )}
              </div>

              {/* Capability filter (only for free/premium tabs) */}
              {tab !== "hub" && (
              <div className="flex gap-1 mt-3 pt-3 border-t border-gray-200">
                <button
                  onClick={() => setCapFilter(capFilter === "image" ? null : "image")}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-medium border transition-all ${
                    capFilter === "image"
                      ? "text-violet-700 bg-violet-50 border-violet-200"
                      :                    "text-gray-600 bg-gray-100 border-gray-200 hover:text-gray-700 hover:bg-gray-200/50"
                  }`}
                >
                  <Eye className="w-2.5 h-2.5" /> Image
                </button>
                <button
                  onClick={() => setCapFilter(capFilter === "file" ? null : "file")}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-medium border transition-all ${
                    capFilter === "file"
                      ? "text-blue-700 bg-blue-50 border-blue-200"
                      :                    "text-gray-600 bg-gray-100 border-gray-200 hover:text-gray-700 hover:bg-gray-200/50"
                  }`}
                >
                  <FileText className="w-2.5 h-2.5" /> File
                </button>
                <button
                  onClick={() => setCapFilter(capFilter === "audio" ? null : "audio")}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-medium border transition-all ${
                    capFilter === "audio"
                      ? "text-amber-700 bg-amber-50 border-amber-200"
                      :                    "text-gray-600 bg-gray-100 border-gray-200 hover:text-gray-700 hover:bg-gray-200/50"
                  }`}
                >
                  <Zap className="w-2.5 h-2.5" /> Audio
                </button>
                <button
                  onClick={() => setCapFilter(capFilter === "video" ? null : "video")}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-medium border transition-all ${
                    capFilter === "video"
                      ? "text-green-700 bg-green-50 border-green-200"
                      :                    "text-gray-600 bg-gray-100 border-gray-200 hover:text-gray-700 hover:bg-gray-200/50"
                  }`}
                >
                  <Zap className="w-2.5 h-2.5" /> Video
                </button>
                {capFilter && (
                  <button
                    onClick={() => setCapFilter(null)}
                    className="text-[10px] text-gray-600 hover:text-gray-700 px-2"
                  >
                    Clear
                  </button>
                )}
              </div>
              )}
            </div>

            {/* Hub tab: HuggingFace models by category */}
            {tab === "hub" ? (
              <div className="space-y-2">
                {/* Search inside Hub */}
                <div className="px-3 pt-2 pb-1">
                  <div className="bg-white border border-gray-200 rounded-xl flex items-center gap-1.5 px-3 focus-within:border-yellow-500/50 transition">
                    <Search className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                    <input
                      type="text"
                      value={hfSearch}
                      onChange={(e) => setHfSearch(e.target.value)}
                      placeholder="Search Hub models by name or task..."
                      className="flex-1 bg-transparent text-gray-900 placeholder-gray-400 py-2 text-[10px] focus:outline-none"
                    />
                    {hfSearch && (
                      <button onClick={() => setHfSearch("")} className="text-gray-400 hover:text-gray-600 p-0.5">
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="max-h-[400px] overflow-y-auto px-3 pb-3 space-y-2">
                  {hfLoading && hfModels.length === 0 ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="w-5 h-5 animate-spin text-yellow-600" />
                      <span className="text-xs text-gray-500 ml-2">Loading Hub models...</span>
                    </div>
                  ) : (
                    <>
                      {/* Category sections — 6 domains covering 52+ tasks */}
                      {HF_TASK_DOMAINS.map((domain) => {
                        let catModels = hfModels.filter((m: any) => {
                          if (hfSearch.trim()) {
                            const q = hfSearch.toLowerCase();
                            if (!(m.id || "").toLowerCase().includes(q) &&
                                !(m.pipeline_tag || "").toLowerCase().includes(q) &&
                                !(m.library_name || "").toLowerCase().includes(q)) return false;
                          }
                          return modelMatchesCategory(m, domain.tasks);
                        });
                        if (catModels.length === 0) return null;
                        catModels = catModels.slice(0, 6);
                        const isExpanded = hfExpandedCategory === domain.name;
                        return (
                          <div key={domain.name} className="animate-fadeIn">
                            <button
                              onClick={() => setHfExpandedCategory(isExpanded ? "" : domain.name)}
                              className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-gray-100 transition border border-transparent hover:border-gray-200"
                            >
                              <div className={`w-7 h-7 rounded-lg ${domain.bgColor} flex items-center justify-center shrink-0`}>
                                {domain.icon}
                              </div>
                              <div className="flex items-center gap-2 min-w-0 flex-1">
                                <span className={`text-[11px] font-semibold ${domain.color} truncate`}>{domain.name}</span>
                                <span className={`text-[7px] text-gray-400`}>{domain.tasks.length} tasks</span>
                              </div>
                              <div className="flex items-center gap-1.5 ml-auto shrink-0">
                                <span className={`text-[8px] px-1.5 py-0.5 rounded-full font-medium ${domain.bgColor} ${domain.color} border ${domain.borderColor}`}>{catModels.length}</span>
                                <ChevronDown className={`w-3 h-3 text-gray-400 transition ${isExpanded ? "rotate-180" : ""}`} />
                              </div>
                            </button>
                            {isExpanded && (
                              <div className="space-y-0.5 mt-0.5 ml-3 pl-3 border-l-2 border-gray-100">
                                {catModels.map((m: any) => (
                                  <button
                                    key={m.id}
                                    onClick={() => {
                                      navigate(`/?q=Tell me about the HuggingFace model ${m.id}`);
                                      setOpen(false);
                                    }}
                                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-yellow-50/50 border border-transparent hover:border-yellow-200 transition text-left group"
                                  >
                                    <div className={`w-7 h-7 rounded-lg bg-gradient-to-br from-yellow-100 to-orange-100 border border-yellow-200 flex items-center justify-center shrink-0`}>
                                      <Heart className="w-3 h-3 text-orange-600" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                      <div className="flex items-center gap-1.5">
                                        <span className="text-[10px] font-medium text-gray-800 truncate leading-tight">{m.id}</span>
                                        {m.library_name && (
                                          <span className="text-[7px] text-gray-400 bg-gray-100 px-1 rounded shrink-0">{m.library_name}</span>
                                        )}
                                      </div>
                                      <div className="flex items-center gap-2 mt-0.5">
                                        {m.downloads > 0 && (
                                          <span className="text-[8px] text-gray-400 flex items-center gap-0.5">
                                            <Download className="w-2 h-2" />{formatNumber(m.downloads)}
                                          </span>
                                        )}
                                        {m.likes > 0 && (
                                          <span className="text-[8px] text-pink-500 flex items-center gap-0.5">
                                            <Heart className="w-2 h-2" />{formatNumber(m.likes)}
                                          </span>
                                        )}
                                        {m.lastModified && (
                                          <span className="text-[8px] text-gray-400">· {timeAgo(m.lastModified)}</span>
                                        )}
                                      </div>
                                    </div>
                                    <span className="text-[8px] text-blue-700/0 group-hover:text-blue-700/70 transition shrink-0 whitespace-nowrap">Ask →</span>
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}

                      {hfSearch && !hfModels.some((m: any) =>
                        (m.id || "").toLowerCase().includes(hfSearch.toLowerCase()) ||
                        (m.pipeline_tag || "").toLowerCase().includes(hfSearch.toLowerCase())
                      ) && !hfLoading && (
                        <div className="flex flex-col items-center py-8 text-center">
                          <Search className="w-6 h-6 text-gray-300 mb-2" />
                          <p className="text-xs text-gray-400">No models found for "{hfSearch}"</p>
                        </div>
                      )}

                      {/* Load More button */}
                      {hfHasMore && !hfSearch && (
                        <div className="flex justify-center pt-1">
                          <button
                            onClick={loadMore}
                            disabled={hfLoadingMore}
                            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-yellow-50 border border-yellow-200 text-[10px] font-medium text-yellow-700 hover:bg-yellow-100 transition disabled:opacity-50"
                          >
                            {hfLoadingMore ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <RefreshCw className="w-3 h-3" />
                            )}
                            {hfLoadingMore ? "Loading..." : `Load more models (+${PAGE_SIZE})`}
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            ) : (
              <>
                {/* Model list for free/premium */}
                <div className="max-h-[420px] overflow-y-auto p-2 space-y-1">
                  {models.map((model) => {
                    const isActive = activeModel?.id === model.id;
                    const provColor = PROVIDER_COLORS[model.provider] || "text-gray-600 bg-gray-100 border-gray-200";
                    return (
                      <button
                        key={model.id}
                        onClick={() => switchToModel(model.id)}
                        className={`w-full flex items-start gap-3 px-3 py-2.5 rounded-xl text-left transition-all duration-200 ${
                          isActive
                            ? model.tier === "free"
                              ? "bg-green-50 border border-green-300 shadow-[0_0_12px_-4px_rgba(34,197,94,0.15)]"
                              : "bg-pink-50 border border-pink-200"
                            : model.tier === "free"
                              ? "hover:bg-green-50 border border-green-200 bg-white"                              : "hover:bg-gray-100 border border-transparent"
                        } ${model.tier === "free" && !isActive ? "border-l-[3px] border-l-green-400" : ""}`}
                      >
                        <div className={`p-1.5 rounded-lg mt-0.5 ${provColor}`}>
                          {PROVIDER_ICONS[model.provider] || <Cpu className="w-3.5 h-3.5" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className={`text-sm font-medium truncate ${
                              model.tier === "free" ? "text-green-800" : "text-gray-900"
                            }`}>
                              {model.name}
                            </span>
                            {model.tier === "free" && model.provider === "ollama" && (
                              <span className="text-[8px] px-1 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 shrink-0">
                                No key needed
                              </span>
                            )}
                            {model.tier === "free" && model.provider === "google" && (
                              <span className="text-[8px] px-1 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 shrink-0">
                                Free tier
                              </span>
                            )}
                            {isActive && (
                              <Check className={`w-3.5 h-3.5 shrink-0 ${
                                model.tier === "free" ? "text-green-600" : "text-pink-600"
                              }`} />
                            )}
                            <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-semibold ${
                              model.tier === "premium"
                                ? "bg-pink-50 text-pink-700 border border-pink-200"
                                : "bg-green-50 text-green-700 border border-green-300"
                            } ${model.tier === "free" ? "shadow-[0_0_6px_-2px_rgba(34,197,94,0.3)]" : ""}`}>
                              {model.tier === "premium" ? "PREMIUM" : "FREE"}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[10px] uppercase tracking-wider text-gray-600 font-medium">
                              {model.provider}
                            </span>
                            <span className="text-gray-300">·</span>
                            <span className="text-[10px] text-gray-500">
                              {model.context_window.toLocaleString()} ctx
                            </span>
                            {model.cost_per_1k_input > 0 && (
                              <>
                                <span className="text-gray-300">·</span>
                                <span className="text-[10px] text-gray-500">
                                  ${model.cost_per_1k_input.toFixed(4)}/1k
                                </span>
                              </>
                            )}
                          </div>
                          {/* Capability badges */}
                          <div className="flex items-center gap-1 mt-1.5 flex-wrap">
                            {model.supports_image && (
                              <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-violet-50 text-violet-700 border border-violet-200 flex items-center gap-0.5">
                                <span className="text-[7px] font-bold">+</span>
                                Image
                              </span>
                            )}
                            {model.supports_file && (
                              <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 flex items-center gap-0.5">
                                <span className="text-[7px] font-bold">+</span>
                                File
                              </span>
                            )}
                            {model.supports_audio && (
                              <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-0.5">
                                <span className="text-[7px] font-bold">+</span>
                                Audio
                              </span>
                            )}
                            {model.supports_video && (
                              <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-green-50 text-green-700 border border-green-200 flex items-center gap-0.5">
                                <span className="text-[7px] font-bold">+</span>
                                Video
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Footer */}
                {models.length === 0 && (
                  <div className="p-8 text-center text-gray-600 text-sm">
                    No {tab} models available
                  </div>
                )}

                <div className="p-3 border-t border-gray-200">
                  <p className="text-[10px] text-gray-500 text-center">
                    Models switch instantly · Changes apply to next conversation turn
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
