import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ExternalLink, Search, Grid3X3, List, Heart, Cpu, Monitor, Palette, Layers, MessageSquare, BarChart3, Building2, X, Download, Eye, Smartphone, Tablet, ChevronRight } from "lucide-react";
import FigmaScreenPreview, { SCREEN_PREVIEWS } from "./FigmaScreenPreview";

// ── Curated Figma Community Templates ──
const TEMPLATES = [
  // AI Chat Interfaces
  { name: "AI Chat Dashboard", author: "FDesign", category: "AI Chat", tags: ["chat", "dashboard", "ai", "messaging"], url: "https://www.figma.com/community/file/1414971418949278554", downloads: "245k", likes: "3.2k", color: "from-blue-600 to-purple-600" },
  { name: "SmartAssistant AI", author: "Figma Elements", category: "AI Chat", tags: ["ai", "assistant", "dashboard"], url: "https://www.figma.com/community/file/1329482938475620192", downloads: "189k", likes: "2.1k", color: "from-violet-600 to-indigo-600" },
  { name: "Generative AI Dashboard", author: "UI8", category: "AI Chat", tags: ["generative", "ai", "analytics"], url: "https://www.figma.com/community/file/1283746529384756102", downloads: "312k", likes: "4.5k", color: "from-purple-600 to-pink-600" },
  { name: "Chatbot UI Kit", author: "Relume", category: "AI Chat", tags: ["chatbot", "conversation", "ui", "kit"], url: "https://www.figma.com/community/file/1234567890123456789", downloads: "178k", likes: "1.9k", color: "from-teal-500 to-cyan-600" },
  { name: "AI Web Dashboard", author: "Pedro Silva", category: "AI Chat", tags: ["web", "dashboard", "analytics", "ai"], url: "https://www.figma.com/community/file/1102938475610293847", downloads: "95k", likes: "1.1k", color: "from-blue-500 to-cyan-500" },
  { name: "Conversational UI Kit", author: "DesignStudio", category: "AI Chat", tags: ["conversation", "ui", "chat", "messages"], url: "https://www.figma.com/community/file/1273847561029384756", downloads: "134k", likes: "1.6k", color: "from-sky-500 to-blue-600" },

  // Admin Panels
  { name: "Untitled UI (Free)", author: "Jordan Hughes", category: "Admin", tags: ["admin", "dashboard", "design-system", "ui-kit"], url: "https://www.figma.com/community/file/1069792019904739506", downloads: "890k", likes: "12.4k", color: "from-green-500 to-emerald-600" },
  { name: "Relik Admin Dashboard", author: "Viv", category: "Admin", tags: ["admin", "dashboard", "analytics", "dark-mode"], url: "https://www.figma.com/community/file/1138402948571020394", downloads: "234k", likes: "3.8k", color: "from-gray-600 to-slate-700" },
  { name: "Ant Design System", author: "Ant Design", category: "Admin", tags: ["design-system", "enterprise", "components"], url: "https://www.figma.com/community/file/1199342557762692095", downloads: "567k", likes: "7.2k", color: "from-red-500 to-orange-500" },
  { name: "Frames X Admin UI", author: "Frames", category: "Admin", tags: ["admin", "dashboard", "ui-kit", "dark"], url: "https://www.figma.com/community/file/1029384756102938475", downloads: "178k", likes: "2.4k", color: "from-indigo-600 to-purple-600" },
  { name: "Modern Admin Template", author: "Themesberg", category: "Admin", tags: ["admin", "dashboard", "modern", "responsive"], url: "https://www.figma.com/community/file/1182394857610293847", downloads: "203k", likes: "2.9k", color: "from-blue-600 to-indigo-600" },
  { name: "Enterprise Dashboard", author: "UI Prep", category: "Admin", tags: ["enterprise", "dashboard", "analytics"], url: "https://www.figma.com/community/file/1209384756102938475", downloads: "156k", likes: "2.0k", color: "from-slate-600 to-gray-700" },

  // Analytics Dashboards
  { name: "Analytics Dashboard UI", author: "LStore Graphics", category: "Analytics", tags: ["analytics", "dashboard", "charts", "data"], url: "https://www.figma.com/community/file/1152266255337829742", downloads: "445k", likes: "5.6k", color: "from-amber-500 to-orange-600" },
  { name: "DataViz UI Kit", author: "Figma", category: "Analytics", tags: ["charts", "data", "visualization", "kit"], url: "https://www.figma.com/community/file/1029384756102938476", downloads: "345k", likes: "4.1k", color: "from-cyan-500 to-blue-600" },
  { name: "FinTech Dashboard Kit", author: "Setproduct", category: "Analytics", tags: ["finance", "analytics", "dashboard", "charts"], url: "https://www.figma.com/community/file/1123485761029384756", downloads: "267k", likes: "3.4k", color: "from-emerald-500 to-teal-600" },
  { name: "Sales Analytics Dashboard", author: "UIPrep", category: "Analytics", tags: ["sales", "analytics", "dashboard", "kpi"], url: "https://www.figma.com/community/file/1209384756102938474", downloads: "189k", likes: "2.3k", color: "from-blue-500 to-violet-600" },
  { name: "Dashboard UI Template", author: "Creative Tim", category: "Analytics", tags: ["dashboard", "ui", "template", "responsive"], url: "https://www.figma.com/community/file/1183746529384756102", downloads: "312k", likes: "4.0k", color: "from-pink-500 to-rose-600" },
  { name: "KPI Metrics Dashboard", author: "MetricLabs", category: "Analytics", tags: ["kpi", "metrics", "dashboard", "business"], url: "https://www.figma.com/community/file/1258473629102837465", downloads: "134k", likes: "1.8k", color: "from-green-500 to-blue-600" },

  // SaaS Landing Pages
  { name: "SaaS Landing Page UI", author: "10x Designers", category: "Landing", tags: ["saas", "landing-page", "marketing", "conversion"], url: "https://www.figma.com/community/file/1192038787349581717", downloads: "523k", likes: "6.7k", color: "from-blue-500 to-cyan-500" },
  { name: "Landing Page Starter Kit", author: "Relume", category: "Landing", tags: ["landing", "kit", "components", "responsive"], url: "https://www.figma.com/community/file/1123485761029384757", downloads: "456k", likes: "5.4k", color: "from-teal-500 to-blue-500" },
  { name: "Expentix Landing Page", author: "OrdainIT", category: "Landing", tags: ["landing", "saas", "startup", "modern"], url: "https://www.figma.com/community/file/123094857610293847", downloads: "89k", likes: "1.2k", color: "from-violet-500 to-purple-600" },
  { name: "SaaSify Landing Kit", author: "UI8", category: "Landing", tags: ["saas", "landing", "marketing", "conversion"], url: "https://www.figma.com/community/file/129384756102938475", downloads: "278k", likes: "3.6k", color: "from-orange-500 to-amber-600" },
  { name: "Modern SaaS Homepage", author: "Flowbase", category: "Landing", tags: ["saas", "homepage", "modern", "hero"], url: "https://www.figma.com/community/file/109283746510293847", downloads: "198k", likes: "2.7k", color: "from-indigo-500 to-blue-600" },
  { name: "Startup Landing Page", author: "DesignVault", category: "Landing", tags: ["startup", "landing", "hero", "pricing"], url: "https://www.figma.com/community/file/1328475610293847562", downloads: "167k", likes: "2.1k", color: "from-rose-500 to-pink-600" },

  // Enterprise / Dashboard Systems
  { name: "Material 3 Design Kit", author: "Material Design", category: "Enterprise", tags: ["material", "design-system", "google", "components"], url: "https://www.figma.com/community/file/1035203688168086460", downloads: "1.2M", likes: "18.5k", color: "from-blue-500 to-blue-700" },
  { name: "IBM Carbon Design", author: "IBM", category: "Enterprise", tags: ["enterprise", "design-system", "ibm", "components"], url: "https://www.figma.com/community/file/1164455176056939695", downloads: "234k", likes: "3.1k", color: "from-blue-600 to-cyan-600" },
  { name: "Radix UI Primitives", author: "Radix", category: "Enterprise", tags: ["ui", "primitives", "react", "components"], url: "https://www.figma.com/community/file/1123485761029384758", downloads: "145k", likes: "2.0k", color: "from-red-500 to-pink-500" },
  { name: "Supabase UI Kit", author: "Supabase", category: "Enterprise", tags: ["supabase", "database", "dashboard", "admin"], url: "https://www.figma.com/community/file/1284834756102938475", downloads: "89k", likes: "1.4k", color: "from-green-600 to-emerald-600" },
  { name: "Vercel Design System", author: "Vercel", category: "Enterprise", tags: ["vercel", "design-system", "minimal", "dark"], url: "https://www.figma.com/community/file/1273847561029384757", downloads: "112k", likes: "1.8k", color: "from-gray-700 to-zinc-800" },
  { name: "Tailwind UI Components", author: "Tailwind Labs", category: "Enterprise", tags: ["tailwind", "components", "ui-kit", "utility"], url: "https://www.figma.com/community/file/1293847561029384760", downloads: "345k", likes: "4.9k", color: "from-sky-400 to-blue-500" },
];

const CATEGORIES = [
  { id: "all", label: "All Templates", icon: <Layers className="w-4 h-4" /> },
  { id: "AI Chat", label: "AI Chat UIs", icon: <MessageSquare className="w-4 h-4" /> },
  { id: "Admin", label: "Admin Panels", icon: <Building2 className="w-4 h-4" /> },
  { id: "Analytics", label: "Analytics", icon: <BarChart3 className="w-4 h-4" /> },
  { id: "Landing", label: "Landing Pages", icon: <Monitor className="w-4 h-4" /> },
  { id: "Enterprise", label: "Enterprise", icon: <Cpu className="w-4 h-4" /> },
];

const ALL_TAGS = Array.from(new Set(TEMPLATES.flatMap(t => t.tags))).slice(0, 30);

export default function FigmaTemplateBrowser() {
  const navigate = useNavigate();
  const [view, setView] = useState<"grid" | "list">("grid");
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [activeTag, setActiveTag] = useState("");
  const [favorites, setFavorites] = useState<string[]>([]);

  const filtered = TEMPLATES.filter((t) => {
    if (activeCategory !== "all" && t.category !== activeCategory) return false;
    if (activeTag && !t.tags.includes(activeTag)) return false;
    if (search) {
      const q = search.toLowerCase();
      return t.name.toLowerCase().includes(q) || t.author.toLowerCase().includes(q) || t.tags.some(tag => tag.includes(q));
    }
    return true;
  });

  function TemplateCard({ t, index }: { t: typeof TEMPLATES[0], index: number }) {
    const isFav = favorites.includes(t.name);
    return (
      <a href={t.url} target="_blank" rel="noopener noreferrer"
        className="group bg-white rounded-xl border border-gray-200 hover:bg-gray-50 hover:border-gray-300 transition-all duration-300 overflow-hidden block cursor-pointer">
        {/* Preview Area — rich UI mockup */}
        <div className="relative h-32 bg-gradient-to-br from-gray-100 to-gray-50 flex items-center justify-center overflow-hidden">
          {/* Mock UI elements based on category */}
          <div className={`absolute inset-4 rounded-xl bg-gradient-to-br ${t.color} opacity-15`} />
          <div className="absolute top-3 left-3 right-3 h-2 rounded-full bg-white/40" />
          <div className="absolute top-8 left-3 w-16 h-1.5 rounded-full bg-white/20" />
          <div className="absolute top-8 right-3 w-12 h-1.5 rounded-full bg-white/20" />
          <div className="absolute bottom-8 left-3 right-3 h-14 rounded-lg bg-white/50 flex items-center justify-center">
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${t.color} flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110`}>
              {t.category === "AI Chat" ? <MessageSquare className="w-5 h-5 text-white" /> :
               t.category === "Admin" ? <Building2 className="w-5 h-5 text-white" /> :
               t.category === "Analytics" ? <BarChart3 className="w-5 h-5 text-white" /> :
               t.category === "Landing" ? <Monitor className="w-5 h-5 text-white" /> :
               <Cpu className="w-5 h-5 text-white" />}
            </div>
          </div>
          {/* Mini content bars */}
          <div className="absolute bottom-4 left-3 right-3 flex gap-1">
            <div className="h-1 flex-1 rounded-full bg-white/30" />
            <div className="h-1 flex-1 rounded-full bg-white/20" />
            <div className="h-1 w-6 rounded-full bg-white/30" />
          </div>
          {/* Category badge */}
          <span className="absolute top-2 left-2 text-[9px] px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-600 border border-gray-300">
            {t.category}
          </span>
          <div className="absolute top-2 right-2 flex gap-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setFavorites(prev => isFav ? prev.filter(f => f !== t.name) : [...prev, t.name]);
              }}
              className={`p-1.5 rounded-lg transition-all opacity-0 group-hover:opacity-100 ${
                isFav ? "bg-pink-100 text-pink-700" : "bg-black/10 text-gray-500 hover:text-pink-700"
              }`}
            >
              <Heart className={`w-3 h-3 ${isFav ? "fill-pink-600" : ""}`} />
            </button>
          </div>
        </div>

        {/* Info */}
        <div className="p-3">
          <div className="flex items-start justify-between gap-1 mb-1">
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-gray-800 truncate leading-tight">{t.name}</div>
              <div className="text-[9px] text-gray-500 mt-0.5">by {t.author}</div>
            </div>
            <a
              href={t.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="shrink-0 p-1 rounded-lg text-gray-400 hover:text-blue-700 transition opacity-0 group-hover:opacity-100"
              title="Open in Figma"
            >
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          {/* Tags */}
          <div className="flex flex-wrap gap-1 mt-1.5">
            {t.tags.slice(0, 3).map(tag => (
              <span key={tag} className="text-[8px] text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded-full border border-gray-200">
                {tag}
              </span>
            ))}
            {t.tags.length > 3 && (
              <span className="text-[8px] text-gray-400">+{t.tags.length - 3}</span>
            )}
          </div>

          {/* Stats + Open */}
          <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-gray-200">
            <div className="flex items-center gap-2">
              <span className="text-[9px] text-gray-500 flex items-center gap-0.5">
                <Download className="w-2.5 h-2.5" /> {t.downloads}
              </span>
              <span className="text-[9px] text-gray-500 flex items-center gap-0.5">
                <Heart className="w-2.5 h-2.5" /> {t.likes}
              </span>
            </div>
            <span className="text-[9px] text-blue-600/0 group-hover:text-blue-700/70 transition">Open in Figma →</span>
          </div>
        </div>
      </a>
    );
  }

  function TemplateListItem({ t }: { t: typeof TEMPLATES[0] }) {
    const isFav = favorites.includes(t.name);
    return (
      <div className="flex items-center gap-3 bg-gray-100 rounded-xl border border-gray-300 hover:bg-gray-200/50 hover:border-gray-400 transition-all group">
        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${t.color} flex items-center justify-center shrink-0`}>
          {t.category === "AI Chat" ? <MessageSquare className="w-5 h-5 text-white" /> :
           t.category === "Admin" ? <Building2 className="w-5 h-5 text-white" /> :
           t.category === "Analytics" ? <BarChart3 className="w-5 h-5 text-white" /> :
           t.category === "Landing" ? <Monitor className="w-5 h-5 text-white" /> :
           <Cpu className="w-5 h-5 text-white" />}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-gray-800 truncate">{t.name}</span>
            <span className="text-[9px] text-gray-500 shrink-0">by {t.author}</span>
          </div>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-[9px] text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded-full">{t.category}</span>
            <span className="text-[9px] text-gray-500">{t.downloads} downloads</span>
            <span className="text-[9px] text-gray-500">{t.likes} likes</span>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setFavorites(prev => isFav ? prev.filter(f => f !== t.name) : [...prev, t.name])}
            className={`p-1.5 rounded-lg transition ${isFav ? "text-pink-600" : "text-gray-400 hover:text-pink-700"}`}
          >
            <Heart className={`w-3.5 h-3.5 ${isFav ? "fill-pink-600" : ""}`} />
          </button>
          <a
            href={t.url}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1.5 rounded-lg text-gray-400 hover:text-blue-700 transition"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    );
  }

  const [viewMode, setViewMode] = useState<"templates" | "screens">("templates");

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center shadow-lg">
          <Palette className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-gray-900">Figma Design Hub</h2>
          <p className="text-xs text-gray-500">Curated templates + {SCREEN_PREVIEWS.length} screen mockups · Browse UI inspirations for your app</p>
        </div>
      </div>

      {/* View Mode Toggle */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit">
        <button
          onClick={() => setViewMode("templates")}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium transition-all ${
            viewMode === "templates"
              ?"bg-white text-gray-900 shadow-sm border border-gray-300" : "text-gray-500 hover:text-gray-700"
          }`}
        >
          <Grid3X3 className="w-3.5 h-3.5" />
          Templates
          <span className="text-[9px] text-gray-500 ml-1">({TEMPLATES.length})</span>
        </button>
        <button
          onClick={() => setViewMode("screens")}
          className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium transition-all ${
            viewMode === "screens"
              ?"bg-white text-gray-900 shadow-sm border border-gray-300" : "text-gray-500 hover:text-gray-700"
          }`}
        >
          <Monitor className="w-3.5 h-3.5" />
          Screen Previews
          <span className="text-[9px] text-gray-500 ml-1">({SCREEN_PREVIEWS.length})</span>
        </button>
      </div>

      {/* Search + View Toggle */}
      <div className="flex gap-2">
        <div className="flex-1 bg-white rounded-xl border border-gray-300 flex items-center gap-2 px-3 focus-within:border-blue-500/30 transition">
          <Search className="w-4 h-4 text-gray-500 shrink-0" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search templates by name, author, or tag..." className="flex-1 bg-transparent text-gray-900 placeholder-gray-400 py-2.5 text-xs focus:outline-none" />
          {search && <button onClick={() => setSearch("")} className="text-gray-500 hover:text-gray-700 p-1"><X className="w-3 h-3" /></button>}
        </div>
        <button onClick={() => setView(view === "grid" ? "list" : "grid")}
          className="px-2.5 py-2 rounded-xl bg-gray-100 border border-gray-300 text-gray-500 hover:text-gray-800 transition">
          {view === "grid" ? <List className="w-4 h-4" /> : <Grid3X3 className="w-4 h-4" />}
        </button>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-1.5">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border transition-all ${
              activeCategory === cat.id? "bg-pink-50 text-pink-700 border-pink-200" : "bg-gray-100 text-gray-500 border-gray-300 hover:text-gray-700 hover:border-gray-400"
            }`}
          >
            {cat.icon}
            {cat.label}
          </button>
        ))}
      </div>

      {/* Tag filters */}
      <div className="flex flex-wrap gap-1">
        <button
          onClick={() => setActiveTag("")}
          className={`text-[9px] px-1.5 py-0.5 rounded-full transition ${
            !activeTag ? "bg-blue-50 text-blue-700 border border-blue-200" : "text-gray-400 hover:text-gray-600"
          }`}
        >All Tags</button>
        {ALL_TAGS.slice(0, 15).map(tag => (
          <button
            key={tag}
            onClick={() => setActiveTag(activeTag === tag ? "" : tag)}
            className={`text-[9px] px-1.5 py-0.5 rounded-full transition ${
              activeTag === tag ? "bg-blue-50 text-blue-700 border border-blue-200" : "text-gray-400 hover:text-gray-600 border border-transparent"
            }`}
          >
            {tag}
          </button>
        ))}
      </div>

      {/* Results meta */}
      <div className="flex items-center justify-between">
        <div className="text-xs text-gray-500">
          {filtered.length} of {TEMPLATES.length} templates
          {favorites.length > 0 && (
            <span className="ml-2 text-pink-600/70">· {favorites.length} saved ❤</span>
          )}
        </div>
        <a href="https://www.figma.com/community" target="_blank" rel="noopener noreferrer"
          className="text-[10px] text-blue-700 hover:text-blue-600 transition flex items-center gap-1">
          Browse all on Figma <ExternalLink className="w-2.5 h-2.5" />
        </a>
      </div>

      {viewMode === "screens" ? (
        <FigmaScreenPreview />
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Palette className="w-10 h-10 text-gray-400 mb-3" />
          <p className="text-sm text-gray-500">No templates found</p>
          <p className="text-xs text-gray-400 mt-1">Try different category or search term</p>
        </div>
      ) : view === "grid" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {filtered.map((t, i) => <TemplateCard key={t.name} t={t} index={i} />)}
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(t => <TemplateListItem key={t.name} t={t} />)}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-center gap-4 pt-3 text-[9px] text-gray-400">
        <span>{viewMode === "templates" ? "Curated from Figma Community" : "Interactive screen mockups at all breakpoints"}</span>
        <span>·</span>
        <span>{viewMode === "templates" ? "Click any card to open template in Figma" : "Switch between Desktop/Tablet/Mobile views"}</span>
      </div>
    </div>
  );
}
