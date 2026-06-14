import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useModels } from "../hooks/useModels";
import AgentVisualizer from "../components/AgentVisualizer";
import HuggingFaceBrowser from "../components/HuggingFaceBrowser";
import FigmaTemplateBrowser from "../components/FigmaTemplateBrowser";
import DataSourceConnector from "../components/DataSourceConnector";
import { Cpu, Database, Network, Globe, Server, Check, X, Info, Activity, Zap, Cloud, HardDrive, Heart, Palette, Link, Settings, Sparkles, Star, Eye, FileText, Music, Brain, Tag, ChevronDown, Sliders, Bot, Layers, Plus, Code2, Mic, Lightbulb, ImagePlus, MessageSquare, BarChart3, GitBranch, HelpCircle, Search, BookOpen, Monitor, Upload, ImageIcon, Terminal } from "lucide-react";
import { getSystemHealth, getMCPTools } from "../services/api";
import type { MCPToolInfo } from "../types";

const MODEL_CATEGORIES = [
  { id: "all", label: "All", icon: <Layers className="w-3 h-3" />, color: "text-gray-600" },
  { id: "text-generation", label: "Text", icon: <Brain className="w-3 h-3" />, color: "text-blue-600" },
  { id: "image", label: "Image", icon: <Eye className="w-3 h-3" />, color: "text-purple-600" },
  { id: "audio", label: "Audio", icon: <Music className="w-3 h-3" />, color: "text-amber-600" },
  { id: "file", label: "File", icon: <FileText className="w-3 h-3" />, color: "text-emerald-600" },
  { id: "vision", label: "Vision", icon: <Eye className="w-3 h-3" />, color: "text-cyan-600" },
  { id: "video", label: "Video", icon: <Zap className="w-3 h-3" />, color: "text-rose-600" },
  { id: "tools", label: "Tools", icon: <Sliders className="w-3 h-3" />, color: "text-indigo-600" },
];

function getModelCategory(model: any): string[] {
  const cats: string[] = [];
  if (model.supports_image || model.supports_vision) cats.push("image", "vision");
  if (model.supports_file) cats.push("file");
  if (model.supports_audio) cats.push("audio");
  if (model.supports_video) cats.push("video");
  if (model.supports_tools) cats.push("tools");
  if (cats.length === 0) cats.push("text-generation");
  return cats;
}

export default function Admin() {
  const navigate = useNavigate();
  const { activeModel, activeTier, freeModels, premiumModels, switchToModel, switchToTier, loading } = useModels();
  const [health, setHealth] = useState<any>(null);
  const [mcpTools, setMcpTools] = useState<MCPToolInfo[]>([]);
  const [activeTab, setActiveTab] = useState<string>("models");
  const [hubSubTab, setHubSubTab] = useState<string>("connections");
  const [toast, setToast] = useState<{ type: string; message: string } | null>(null);

  useEffect(() => {
    getSystemHealth().then(setHealth).catch(() => {});
    getMCPTools().then((d) => setMcpTools(d.tools)).catch(() => {});
  }, []);

  const showToast = (type: string, message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3000);
  };

  const tabs = [
    { id: "models", label: "Models", icon: <Cpu className="w-4 h-4" /> },
    { id: "agents", label: "Agents", icon: <Network className="w-4 h-4" /> },
    { id: "mcp", label: "MCP Tools", icon: <Zap className="w-4 h-4" /> },
    { id: "hub", label: "Hub", icon: <Heart className="w-4 h-4" /> },
    { id: "system", label: "System", icon: <Activity className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#f0f0f3]">
      {/* Toast notifications */}
      {toast && (
        <div className={`toast-${toast.type} animate-slide-up`}>
          {toast.type === "success" ? <Check className="w-4 h-4 inline mr-2" /> : null}
          {toast.type === "error" ? <X className="w-4 h-4 inline mr-2" /> : null}
          {toast.type === "info" ? <Info className="w-4 h-4 inline mr-2" /> : null}
          {toast.message}
        </div>
      )}

      {/* Page title bar */}
      <div className="flex items-center justify-between px-4 lg:px-6 py-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-600/20">
            <Settings className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold text-gray-900">Admin</h1>
            <p className="text-[10px] text-gray-600">System configuration & management</p>
          </div>
        </div>
        <button
          onClick={() => navigate("/")}
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-medium text-gray-600 hover:text-gray-800 hover:bg-gray-100 border border-gray-200 transition"
        >
          ← Back to Chat
        </button>
      </div>

      {/* Tabs */}
      <div className="px-4 lg:px-6 py-2">
        <div className="flex gap-1 bg-gray-100 rounded-xl p-0.5 w-fit">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-[10px] font-medium transition-all duration-200 ${
                activeTab === tab.id
                  ? "bg-white text-gray-900 shadow-sm border border-gray-200"
                  : "text-gray-600 hover:text-gray-700"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <main className="flex-1 px-4 lg:px-6 py-4 space-y-4">
        {/* Models Tab */}
        {activeTab === "models" && (
          <>
            {/* Active Model Card */}
            <div className="bg-white border border-pink-200 rounded-2xl p-6 shadow-sm bg-gradient-to-br from-pink-50 to-rose-50">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center">
                    <Cpu className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">Active Model</h2>
                    <p className="text-xs text-gray-600">Currently running inference engine</p>
                  </div>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                  activeTier === "premium"
                    ? "bg-pink-50 text-pink-700 border border-pink-200"
                    : "bg-green-50 text-green-700 border border-green-200"
                }`}>
                  {activeTier === "premium" ? "PREMIUM" : "FREE"}
                </div>
              </div>
              {activeModel && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    { label: "Model", value: activeModel.name },
                    { label: "Provider", value: activeModel.provider },
                    { label: "Context Window", value: `${(activeModel.context_window / 1000).toFixed(0)}K tokens` },
                    { label: "Cost/1K Input", value: activeModel.cost_per_1k_input > 0 ? `$${activeModel.cost_per_1k_input.toFixed(4)}` : "Free" },
                  ].map((item) => (
                    <div key={item.label} className="bg-white border border-gray-200 rounded-xl p-3 shadow-sm">
                      <div className="text-[10px] text-gray-600 uppercase tracking-wider mb-1">{item.label}</div>
                      <div className="text-sm font-medium text-gray-800">{item.value}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

                    {/* Free Models by Category */}
            <ModelSection
              title="Free Models"
              icon={<Sparkles className="w-3.5 h-3.5" />}
              color="green"
              models={freeModels}
              activeModel={activeModel}
              onSelect={async (modelId) => {
                try {
                  await switchToModel(modelId);
                  showToast("success", `Switched to ${freeModels.find(m => m.id === modelId)?.name}`);
                } catch { showToast("error", "Failed to switch model"); }
              }}
              categories={MODEL_CATEGORIES}
              getCategory={getModelCategory}
            />

            {/* Premium Models by Category */}
            <ModelSection
              title="Premium Models"
              icon={<Star className="w-3.5 h-3.5" />}
              color="pink"
              models={premiumModels}
              activeModel={activeModel}
              onSelect={async (modelId) => {
                try {
                  await switchToModel(modelId);
                  showToast("success", `Switched to ${premiumModels.find(m => m.id === modelId)?.name}`);
                } catch { showToast("error", "Failed to switch model"); }
              }}
              categories={MODEL_CATEGORIES}
              getCategory={getModelCategory}
              premium
            />
          </>
        )}

        {/* Agents Tab */}
        {activeTab === "agents" && (
          <div className="space-y-4">
            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900 mb-1">Multi-Agent Orchestration</h2>
              <p className="text-xs text-gray-600 mb-4">LangGraph-powered agent system with 8 specialist agents</p>
              <AgentVisualizer />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { name: "Supervisor", desc: "Query classification & routing to specialist agents", status: "Active", color: "from-blue-600 to-purple-600" },
                { name: "RAG Agent", desc: "Retrieval-Augmented Generation with multi-strategy search", status: "Active", color: "from-cyan-500 to-blue-500" },
                { name: "Code Agent", desc: "Source code analysis using tree-sitter AST parsing", status: "Active", color: "from-green-500 to-emerald-500" },
                { name: "Jira Agent", desc: "Ticket tracking, sprint analysis, issue resolution", status: "Active", color: "from-amber-500 to-orange-500" },
                { name: "Database Agent", desc: "Schema discovery, query analysis, data lineage", status: "Active", color: "from-cyan-500 to-teal-500" },
                { name: "Cloud Agent", desc: "AWS/Azure/GCP resource discovery & monitoring", status: "Active", color: "from-orange-500 to-red-500" },
                { name: "On-Prem Agent", desc: "Server config analysis across dev/sit/ft/dr/prod", status: "Active", color: "from-green-500 to-lime-500" },
                { name: "MCP Agent", desc: "Model Context Protocol for tool sharing & context", status: "Active", color: "from-pink-500 to-rose-500" },
              ].map((agent) => (
                <button
                  key={agent.name}
                  onClick={() => navigate(`/?q=How does the ${agent.name} work?`)}
                  className="text-left bg-white border border-gray-200 rounded-2xl p-4 shadow-sm flex items-start gap-3 hover:bg-gray-100 transition-all duration-200 cursor-pointer group"
                >
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${agent.color} flex items-center justify-center shrink-0`}>
                    <Network className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-semibold text-gray-800">{agent.name}</h4>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-green-700 bg-green-50 px-2 py-0.5 rounded-full border border-green-200">Active</span>
                        <span className="text-[9px] text-blue-600/0 group-hover:text-blue-600/70 transition-all duration-200">Ask →</span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-600 mt-1">{agent.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* MCP Tab */}
        {activeTab === "mcp" && (
          <div className="space-y-4">
            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Model Context Protocol</h2>
                  <p className="text-xs text-gray-600">Tools & context sharing across AI models</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {mcpTools.map((tool) => (
                  <button
                    key={tool.name}
                    onClick={() => navigate(`/?q=Tell me about the ${tool.name} MCP tool`)}
                    className="text-left bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:bg-gray-50 transition group"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Zap className="w-4 h-4 text-pink-400" />
                      <span className="text-sm font-medium text-gray-800">{tool.name}</span>
                      <span className="ml-auto text-[9px] text-blue-600/0 group-hover:text-blue-600/70 transition-all duration-200">Ask →</span>
                    </div>
                    <p className="text-xs text-gray-600 mb-2">{tool.description}</p>
                    {tool.input_schema && typeof tool.input_schema === 'object' && 'properties' in tool.input_schema && (
                      <div className="flex flex-wrap gap-1">
                        {Object.keys((tool.input_schema as Record<string, any>).properties || {}).map((key) => (
                          <span key={key} className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded-full">
                            {key}
                          </span>
                        ))}
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}        {/* Hub Tab — Connections / Models / Design */}
        {activeTab === "hub" && (
          <div className="space-y-4">
            {/* Hub sub-tabs */}
            <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit">
              <button
                onClick={() => setHubSubTab("connections")}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium transition-all duration-200 ${
                  hubSubTab === "connections"
                    ? "bg-white text-gray-900 shadow-sm border border-gray-200"
                    : "text-gray-600 hover:text-gray-700"
                }`}
              >
                <Link className="w-3.5 h-3.5" />
                Connections
              </button>
              <button
                onClick={() => setHubSubTab("models")}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium transition-all duration-200 ${
                  hubSubTab === "models"
                    ? "bg-white text-gray-900 shadow-sm border border-gray-200"
                    : "text-gray-600 hover:text-gray-700"
                }`}
              >
                <Heart className="w-3.5 h-3.5" />
                Models Hub
              </button>
              <button
                onClick={() => setHubSubTab("design")}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium transition-all duration-200 ${
                  hubSubTab === "design"
                    ? "bg-white text-gray-900 shadow-sm border border-gray-200"
                    : "text-gray-600 hover:text-gray-700"
                }`}
              >
                <Palette className="w-3.5 h-3.5" />
                Design Hub
              </button>
            </div>

            {hubSubTab === "connections" ? (
              <DataSourceConnector />
            ) : hubSubTab === "models" ? (
              <HuggingFaceBrowser />
            ) : (
              <FigmaTemplateBrowser />
            )}
          </div>
        )}

        {/* System Tab */}
        {activeTab === "system" && (
          <div className="space-y-4">
            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                  <Activity className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">System Health</h2>
                  <p className="text-xs text-gray-600">Infrastructure & service status</p>
                </div>
              </div>

              {health ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {Object.entries(health.services || {}).map(([name, info]: [string, any]) => (
                    <button
                      key={name}
                      onClick={() => navigate(`/?q=What is the status of ${name} service?`)}
                      className="text-left bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:bg-gray-50 transition group"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs text-gray-600 capitalize">{name}</span>
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${
                            info.status === "healthy" ? "bg-green-400" : "bg-red-400"
                          }`} />
                          <span className="text-[9px] text-blue-600/0 group-hover:text-blue-600/70 transition-all duration-200">Ask →</span>
                        </div>
                      </div>
                      <div className="text-sm font-medium text-gray-800 capitalize">{info.status}</div>
                      {info.latency_ms && (
                        <div className="text-[10px] text-gray-600 mt-1">{info.latency_ms}ms</div>
                      )}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="bg-white border border-gray-200 rounded-xl p-8 text-center shadow-sm">
                  <Activity className="w-8 h-8 text-gray-600 mx-auto mb-2" />
                  <p className="text-sm text-gray-600">System health data unavailable</p>
                  <p className="text-xs text-gray-600 mt-1">Connect to backend to see status</p>
                </div>
              )}
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
              <h3 className="text-sm font-semibold text-gray-800 mb-3">System Architecture</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { name: "Vector DB", icon: <Database className="w-4 h-4" />, desc: "Milvus" },
                  { name: "Graph DB", icon: <Network className="w-4 h-4" />, desc: "Neo4j" },
                  { name: "SQL DB", icon: <HardDrive className="w-4 h-4" />, desc: "PostgreSQL" },
                  { name: "Cache", icon: <Server className="w-4 h-4" />, desc: "Redis" },
                  { name: "LLM Layer", icon: <Cpu className="w-4 h-4" />, desc: "LiteLLM" },
                  { name: "Orchestration", icon: <Network className="w-4 h-4" />, desc: "LangGraph" },
                  { name: "Embeddings", icon: <Zap className="w-4 h-4" />, desc: "Multi-provider" },
                  { name: "Protocol", icon: <Globe className="w-4 h-4" />, desc: "MCP" },
                ].map((svc) => (
                  <button
                    key={svc.name}
                    onClick={() => navigate(`/?q=How is ${svc.name} (${svc.desc}) configured in EnterpriseMind?`)}
                    className="bg-white border border-gray-200 rounded-xl p-3 shadow-sm text-center hover:bg-gray-100 transition group"
                  >
                    <div className="flex justify-center mb-2 text-blue-600">{svc.icon}</div>
                    <div className="text-xs font-medium text-gray-700">{svc.name}</div>
                    <div className="text-[10px] text-gray-600">{svc.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

const TIER_STYLES = {
  green: { dot: "bg-green-400", badge: "bg-green-50 text-green-700 border-green-200", activeTab: "border-green-300 bg-green-50 text-green-700", countText: "text-green-400" },
  pink: { dot: "bg-pink-400", badge: "bg-pink-50 text-pink-700 border-pink-200", activeTab: "border-pink-300 bg-pink-50 text-pink-700", countText: "text-pink-400" },
};

function ModelSection({ title, icon, color, models, activeModel, onSelect, categories, getCategory, premium }: {
  title: string;
  icon: React.ReactNode;
  color: "green" | "pink";
  models: any[];
  activeModel: any;
  onSelect: (id: string) => void;
  categories: { id: string; label: string; icon: React.ReactNode; color: string }[];
  getCategory: (m: any) => string[];
  premium?: boolean;
}) {
  const [catFilter, setCatFilter] = useState("all");
  const styles = TIER_STYLES[color];

  const filtered = catFilter === "all"
    ? models
    : models.filter(m => getCategory(m).includes(catFilter));

  const catCounts = categories.reduce((acc, cat) => {
    if (cat.id === "all") return acc;
    acc[cat.id] = models.filter(m => getCategory(m).includes(cat.id)).length;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div>
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <div className={`w-2 h-2 rounded-full ${styles.dot}`} />
        <h3 className="text-sm font-semibold text-gray-800">{title}</h3>
        <span className={`text-[10px] ${styles.badge} px-2 py-0.5 rounded-full`}>{filtered.length} shown</span>
        <span className="text-[9px] text-gray-400">of {models.length} total</span>
      </div>

      {/* Category filter tabs */}
      <div className="flex gap-1 mb-3 flex-wrap">
        {categories.map(cat => {
          const count = cat.id === "all" ? models.length : (catCounts[cat.id] || 0);
          return (
            <button
              key={cat.id}
              onClick={() => setCatFilter(cat.id)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-medium border transition-all ${
                catFilter === cat.id
                  ? styles.activeTab
                  : "border-gray-200 text-gray-600 hover:bg-gray-100"
              } ${count === 0 && cat.id !== "all" ? "opacity-40" : ""}`}
            >
              {cat.icon}
              {cat.label}
              <span className={`text-[8px] ml-0.5 ${
                catFilter === cat.id ? styles.countText : "text-gray-400"
              }`}>({count})</span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-center bg-white rounded-xl border border-gray-200">
          <Cpu className="w-8 h-8 text-gray-300 mb-2" />
          <p className="text-xs text-gray-500">No {title.toLowerCase()} in this category</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3">
          {filtered.map((model) => (
            <ModelCard
              key={model.id}
              model={model}
              isActive={activeModel?.id === model.id}
              onSelect={() => onSelect(model.id)}
              premium={premium}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function getCompanyFeatures(provider: string, nav: (path: string) => void): { id: string; label: string; desc: string; icon: React.ReactNode; bg: string; iconColor: string; action: () => void }[] {
  const p = (provider || "").toLowerCase();
  if (p === "openai") {
    return [
      { id: "co-files", label: "Files (PDF/DOC/XLSX)", desc: "Attach documents for analysis", icon: <FileText className="w-3.5 h-3.5" />, bg: "bg-blue-50", iconColor: "text-blue-600", action: () => nav(`/?q=Upload and analyze a PDF document using GPT`) },
      { id: "co-images", label: "Upload Images", desc: "Vision & image analysis", icon: <ImageIcon className="w-3.5 h-3.5" />, bg: "bg-purple-50", iconColor: "text-purple-600", action: () => nav(`/?q=Analyze this image using GPT-4o vision`) },
      { id: "co-dalle", label: "DALL·E Image Gen", desc: "Generate images from text", icon: <ImagePlus className="w-3.5 h-3.5" />, bg: "bg-pink-50", iconColor: "text-pink-600", action: () => nav(`/?q=Generate an image of [prompt] using DALL-E 3`) },
      { id: "co-data", label: "Data Analysis", desc: "Code interpreter & plotting", icon: <BarChart3 className="w-3.5 h-3.5" />, bg: "bg-amber-50", iconColor: "text-amber-600", action: () => nav(`/?q=Analyze this CSV data with code interpreter`) },
      { id: "co-search", label: "Web Search (Browsing)", desc: "Real-time internet access", icon: <Search className="w-3.5 h-3.5" />, bg: "bg-green-50", iconColor: "text-green-600", action: () => nav(`/?q=Search the web for the latest news`) },
      { id: "co-gpt", label: "Create Custom GPT", desc: "Build a tailored assistant", icon: <Settings className="w-3.5 h-3.5" />, bg: "bg-gray-100", iconColor: "text-gray-600", action: () => nav(`/?q=Tell me how to create a custom GPT for my use case`) },
    ];
  }
  if (p === "anthropic") {
    return [
      { id: "co-docs-an", label: "Documents (PDF/TXT/MD)", desc: "Upload large documents", icon: <FileText className="w-3.5 h-3.5" />, bg: "bg-amber-50", iconColor: "text-amber-600", action: () => nav(`/?q=Analyze this document using Claude's large context`) },
      { id: "co-code-an", label: "Code Files (.py/.js/.java)", desc: "Attach source for debugging", icon: <Code2 className="w-3.5 h-3.5" />, bg: "bg-green-50", iconColor: "text-green-600", action: () => nav(`/?q=Debug this code file using Claude`) },
      { id: "co-images-an", label: "Images", desc: "Visual analysis & charts", icon: <ImageIcon className="w-3.5 h-3.5" />, bg: "bg-purple-50", iconColor: "text-purple-600", action: () => nav(`/?q=Describe this image using Claude 3.5 Sonnet`) },
      { id: "co-projects", label: "Projects (Knowledge)", desc: "Persistent context per chat", icon: <BookOpen className="w-3.5 h-3.5" />, bg: "bg-indigo-50", iconColor: "text-indigo-600", action: () => nav(`/?q=Create a Claude project with knowledge base for my team`) },
      { id: "co-artifacts", label: "Artifacts (Live Preview)", desc: "Interactive code/websites", icon: <Monitor className="w-3.5 h-3.5" />, bg: "bg-cyan-50", iconColor: "text-cyan-600", action: () => nav(`/?q=Create an interactive artifact using Claude`) },
    ];
  }
  if (p === "google" || p === "google-gemini") {
    return [
      { id: "co-drive", label: "Google Drive", desc: "Attach Docs & Sheets", icon: <Database className="w-3.5 h-3.5" />, bg: "bg-blue-50", iconColor: "text-blue-600", action: () => nav(`/?q=Find and summarize my Google Doc`) },
      { id: "co-gmail", label: "@Gmail", desc: "Search & summarize emails", icon: <MessageSquare className="w-3.5 h-3.5" />, bg: "bg-red-50", iconColor: "text-red-600", action: () => nav(`/?q=Summarize my recent Gmail emails`) },
      { id: "co-maps", label: "@Maps", desc: "Directions & places", icon: <Globe className="w-3.5 h-3.5" />, bg: "bg-green-50", iconColor: "text-green-600", action: () => nav(`/?q=Show me directions from San Francisco to Los Angeles`) },
      { id: "co-youtube", label: "@YouTube", desc: "Search & watch videos", icon: <Monitor className="w-3.5 h-3.5" />, bg: "bg-red-50", iconColor: "text-red-600", action: () => nav(`/?q=Find a YouTube tutorial on Gemini API`) },
      { id: "co-gems", label: "Gems (Custom Experts)", desc: "Specialized assistants", icon: <Sparkles className="w-3.5 h-3.5" />, bg: "bg-purple-50", iconColor: "text-purple-600", action: () => nav(`/?q=Create a custom Gemini Gem for code review`) },
    ];
  }
  if (p === "deepseek") {
    return [
      { id: "co-deep-file", label: "File Upload", desc: "Attach docs or code", icon: <Upload className="w-3.5 h-3.5" />, bg: "bg-blue-50", iconColor: "text-blue-600", action: () => nav(`/?q=Analyze this file using DeepSeek`) },
      { id: "co-deep-search", label: "Web Search", desc: "Toggle internet browsing", icon: <Search className="w-3.5 h-3.5" />, bg: "bg-green-50", iconColor: "text-green-600", action: () => nav(`/?q=Search the web using DeepSeek`) },
      { id: "co-reason", label: "Reason (R1 Thinking)", desc: "Deep reasoning toggle", icon: <Lightbulb className="w-3.5 h-3.5" />, bg: "bg-amber-50", iconColor: "text-amber-600", action: () => nav(`/?q=Solve this complex math problem using DeepSeek R1 thinking mode`) },
    ];
  }
  if (p === "mistral") {
    return [
      { id: "co-mis-file", label: "File Upload", desc: "Attach documents", icon: <FileText className="w-3.5 h-3.5" />, bg: "bg-blue-50", iconColor: "text-blue-600", action: () => nav(`/?q=Analyze this file using Mistral`) },
      { id: "co-le-chat", label: "Le Chat Mode", desc: "Conversational AI", icon: <MessageSquare className="w-3.5 h-3.5" />, bg: "bg-cyan-50", iconColor: "text-cyan-600", action: () => nav(`/?q=Chat with Mistral Le Chat mode`) },
      { id: "co-api-mis", label: "API Access", desc: "Developer endpoints", icon: <Terminal className="w-3.5 h-3.5" />, bg: "bg-gray-100", iconColor: "text-gray-600", action: () => nav(`/?q=How to use Mistral API`) },
    ];
  }
  if (p === "meta") {
    return [
      { id: "co-meta-file", label: "File Upload", desc: "Attach documents", icon: <FileText className="w-3.5 h-3.5" />, bg: "bg-blue-50", iconColor: "text-blue-600", action: () => nav(`/?q=Analyze this file using Llama`) },
      { id: "co-meta-code", label: "Code Analysis", desc: "Debug & optimize", icon: <Code2 className="w-3.5 h-3.5" />, bg: "bg-green-50", iconColor: "text-green-600", action: () => nav(`/?q=Review and optimize this code using Llama`) },
      { id: "co-meta-research", label: "Research Mode", desc: "Deep analysis", icon: <Brain className="w-3.5 h-3.5" />, bg: "bg-purple-50", iconColor: "text-purple-600", action: () => nav(`/?q=Research this topic thoroughly using Llama`) },
    ];
  }
  if (p === "cohere") {
    return [
      { id: "co-coh-file", label: "Document Analysis", desc: "Attach & analyze", icon: <FileText className="w-3.5 h-3.5" />, bg: "bg-blue-50", iconColor: "text-blue-600", action: () => nav(`/?q=Analyze this document using Command-R`) },
      { id: "co-coh-search", label: "RAG Search", desc: "Retrieval-Augmented Gen", icon: <Search className="w-3.5 h-3.5" />, bg: "bg-green-50", iconColor: "text-green-600", action: () => nav(`/?q=Search and retrieve information using Cohere RAG`) },
    ];
  }
  return [];
}

function ModelActionsMenu({ model, onClose }: { model: any; onClose: () => void }) {
  const navigate = useNavigate();
  const tag = (model.name || "").toLowerCase();
  const isTextGen = !model.supports_image && !model.supports_vision && !model.supports_audio;
  const isImage = model.supports_image || false;
  const isVision = model.supports_vision || false;
  const isAudio = model.supports_audio || false;

  const companyOptions = getCompanyFeatures(model.provider || "", navigate);

  const genericOptions = [
    { id: "ask", label: "Chat with Model", desc: "Ask questions and get responses", icon: <MessageSquare className="w-3.5 h-3.5" />, bg: "bg-blue-50", iconColor: "text-blue-600", action: () => navigate(`/?q=Tell me about ${model.name}`) },
    { id: "analyze", label: "Analyze Data", desc: "Upload & analyze with this model", icon: <BarChart3 className="w-3.5 h-3.5" />, bg: "bg-purple-50", iconColor: "text-purple-600", action: () => navigate(`/?q=Analyze this data using ${model.name}`) },
    { id: "code", label: "Generate Code", desc: "Write code using this model", icon: <Code2 className="w-3.5 h-3.5" />, bg: "bg-green-50", iconColor: "text-green-600", action: () => navigate(`/?q=Write code using ${model.name}`) },
    ...(isTextGen ? [{ id: "think", label: "Extended Thinking", desc: "Deep reasoning mode", icon: <Lightbulb className="w-3.5 h-3.5" />, bg: "bg-amber-50", iconColor: "text-amber-600", action: () => navigate(`/?q=I need extended thinking on this using ${model.name}`) }] : []),
    ...(isImage ? [{ id: "image", label: "Generate Image", desc: "Create images from text", icon: <ImagePlus className="w-3.5 h-3.5" />, bg: "bg-pink-50", iconColor: "text-pink-600", action: () => navigate(`/?q=Generate an image of [your prompt] using ${model.name}`) }] : []),
    ...(isVision ? [{ id: "vision", label: "Analyze Image", desc: "Upload and analyze images", icon: <Eye className="w-3.5 h-3.5" />, bg: "bg-violet-50", iconColor: "text-violet-600", action: () => navigate(`/?q=Analyze this image using ${model.name}`) }] : []),
    ...(isAudio ? [{ id: "audio", label: "Transcribe Audio", desc: "Speech to text processing", icon: <Mic className="w-3.5 h-3.5" />, bg: "bg-amber-50", iconColor: "text-amber-600", action: () => navigate(`/?q=Transcribe this audio using ${model.name}`) }] : []),
    { id: "compare", label: "Compare Models", desc: "Side-by-side evaluation", icon: <GitBranch className="w-3.5 h-3.5" />, bg: "bg-cyan-50", iconColor: "text-cyan-600", action: () => navigate(`/?q=Compare ${model.name} with other similar models`) },
    { id: "docs", label: "View Documentation", desc: "Open provider website", icon: <HelpCircle className="w-3.5 h-3.5" />, bg: "bg-gray-50", iconColor: "text-gray-600", action: () => window.open(`https://huggingface.co/${model.name}`, '_blank') },
  ];

  const options = [...companyOptions, ...(companyOptions.length > 0 ? [{ id: "sep", label: "", desc: "", icon: <></>, bg: "", iconColor: "", action: () => {} }] : []), ...genericOptions];

  return (
    <>
      <div className="fixed inset-0 z-50" onClick={onClose} />
      <div className="absolute right-0 bottom-full mb-2 z-[60] w-[220px] animate-fade-in" onClick={(e) => e.stopPropagation()}>
        <div className="bg-white rounded-xl border border-gray-200 shadow-2xl overflow-hidden">
          <div className="px-3 py-2 border-b border-gray-100 bg-gray-50">
            <div className="text-[9px] font-semibold text-gray-700 truncate">{model.name}</div>
            <div className="text-[8px] text-gray-400 mt-0.5">{options.length} actions available</div>
          </div>
          <div className="p-1.5 space-y-0.5">
            {options.map((opt, idx) =>
              opt.id === "sep" ? (
                <div key="sep" className="flex items-center gap-2 px-2 py-0.5">
                  <div className="flex-1 h-px bg-gray-200" />
                  <span className="text-[7px] text-gray-400 uppercase tracking-wider">Generic</span>
                  <div className="flex-1 h-px bg-gray-200" />
                </div>
              ) : (
                <button key={opt.id} onClick={() => { opt.action(); onClose(); }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-gray-50 transition text-left group">
                  <div className={`w-7 h-7 rounded-lg ${opt.bg} flex items-center justify-center shrink-0`}>
                    <span className={opt.iconColor}>{opt.icon}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[10px] font-medium text-gray-700 group-hover:text-gray-900">{opt.label}</div>
                    <div className="text-[8px] text-gray-400 truncate">{opt.desc}</div>
                  </div>
                </button>
              )
            )}
          </div>
        </div>
      </div>
    </>
  );
}

function ModelCard({ model, isActive, onSelect, premium }: {
  model: any;
  isActive: boolean;
  onSelect: () => void;
  premium?: boolean;
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={onSelect}
        className={`w-full text-left bg-white border border-gray-200 rounded-2xl p-4 shadow-sm transition-all duration-200 ${
          isActive
            ? premium
              ? "border-pink-500/30 bg-pink-50"
              : "border-blue-500/30 bg-blue-50"
            : ""
        }`}
      >
        <div className="flex items-start justify-between mb-2">
          <div className="flex items-center gap-2">
            <Cpu className={`w-4 h-4 ${premium ? "text-pink-400" : "text-blue-600"}`} />
            <span className="text-sm font-semibold text-gray-800">{model.name}</span>
          </div>
          <div className="flex items-center gap-1">
            {/* + Action Menu button */}
            <button
              onClick={(e) => { e.stopPropagation(); setMenuOpen(!menuOpen); }}
              className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all ${
                menuOpen
                  ? "bg-blue-500 text-white ring-2 ring-blue-300"
                  : "text-gray-400 hover:text-blue-700 hover:bg-blue-50 opacity-0 group-hover:opacity-100"
              }`}
              title="Model actions"
            >
              <Plus className={`w-3.5 h-3.5 transition-transform duration-200 ${menuOpen ? 'rotate-45' : ''}`} />
            </button>
            {menuOpen && <ModelActionsMenu model={model} onClose={() => setMenuOpen(false)} />}
            {isActive && <Check className={`w-4 h-4 ${premium ? "text-pink-400" : "text-blue-600"}`} />}
          </div>
        </div>
        <p className="text-xs text-gray-600 mb-3">{model.description}</p>
        <div className="flex flex-wrap gap-1.5">
          <span className="text-[10px] text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full border border-gray-200">
            {model.provider}
          </span>
          <span className="text-[10px] text-gray-600 bg-gray-100 px-2 py-0.5 rounded-full border border-gray-200">
            {(model.context_window / 1000).toFixed(0)}K ctx
          </span>
          {model.cost_per_1k_input > 0 ? (
            <span className="text-[10px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
              ${model.cost_per_1k_input.toFixed(4)}/1k
            </span>
          ) : (
            <span className="text-[10px] text-green-700 bg-green-50 px-2 py-0.5 rounded-full border border-green-200">
              Free
            </span>
          )}
          {model.supports_vision && (
            <span className="text-[10px] text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200">
              Vision
            </span>
          )}
        </div>
      </button>
    </div>
  );
}
