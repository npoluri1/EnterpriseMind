import React, { useState } from "react";
import {
  Monitor, Smartphone, Tablet, Maximize2, Minus, Plus,
  ChevronLeft, ChevronRight, X, ExternalLink, Eye
} from "lucide-react";

interface ScreenPreview {
  id: string;
  name: string;
  category: string;
  description: string;
  elements: PreviewElement[];
}

interface PreviewElement {
  type: "header" | "sidebar" | "content" | "card" | "chart" | "table" | "form" | "button" | "input" | "icon" | "text";
  x: number; // percentage 0-100
  y: number;
  width: number;
  height: number;
  color: string;
  label?: string;
  variant?: "primary" | "secondary" | "success" | "warning" | "danger" | "info";
}

export const SCREEN_PREVIEWS: ScreenPreview[] = [
  {
    id: "dashboard-analytics",
    name: "Analytics Dashboard",
    category: "Dashboard",
    description: "Full-featured analytics dashboard with KPIs, charts, and data tables",
    elements: [
      { type: "header", x: 0, y: 0, width: 100, height: 8, color: "from-blue-600/30 to-purple-600/30", label: "Navigation Bar" },
      { type: "sidebar", x: 0, y: 8, width: 18, height: 92, color: "from-gray-100 to-transparent", label: "Sidebar Menu" },
      { type: "card", x: 22, y: 12, width: 35, height: 18, color: "from-blue-500/20 to-cyan-500/20", label: "Revenue KPI", variant: "primary" },
      { type: "card", x: 60, y: 12, width: 35, height: 18, color: "from-green-500/20 to-emerald-500/20", label: "Users KPI", variant: "success" },
      { type: "card", x: 22, y: 33, width: 35, height: 18, color: "from-purple-500/20 to-pink-500/20", label: "Orders KPI", variant: "secondary" },
      { type: "card", x: 60, y: 33, width: 35, height: 18, color: "from-amber-500/20 to-orange-500/20", label: "Growth KPI", variant: "warning" },
      { type: "chart", x: 22, y: 55, width: 48, height: 40, color: "from-gray-100 to-gray-50", label: "Revenue Chart" },
      { type: "table", x: 73, y: 55, width: 24, height: 40, color: "from-gray-100 to-transparent", label: "Top Products" },
    ]
  },
  {
    id: "chat-interface",
    name: "AI Chat Interface",
    category: "AI Chat",
    description: "Modern AI chat interface with model picker and message bubbles",
    elements: [
      { type: "header", x: 0, y: 0, width: 100, height: 7, color: "from-blue-600/30 to-purple-600/30", label: "Chat Header" },
      { type: "text", x: 5, y: 12, width: 60, height: 4, color: "from-blue-400/30 to-purple-400/30", label: "Welcome Message" },
      { type: "text", x: 5, y: 19, width: 70, height: 8, color: "from-gray-100 to-gray-50", label: "Assistant Response" },
      { type: "text", x: 5, y: 31, width: 45, height: 4, color: "from-cyan-400/20 to-blue-400/20", label: "User Message (right aligned)" },
      { type: "text", x: 5, y: 38, width: 65, height: 10, color: "from-purple-400/20 to-pink-400/20", label: "Assistant Response with Code" },
      { type: "text", x: 5, y: 52, width: 50, height: 6, color: "from-green-400/20 to-emerald-400/20", label: "Follow-up Answer" },
      { type: "input", x: 5, y: 82, width: 90, height: 9, color: "from-gray-100 to-gray-50", label: "Chat Input Area" },
      { type: "button", x: 90, y: 84, width: 5, height: 5, color: "from-blue-500/40 to-purple-500/40", label: "Send Button" },
    ]
  },
  {
    id: "admin-settings",
    name: "Admin Panel",
    category: "Admin",
    description: "Enterprise admin panel with system configuration and management",
    elements: [
      { type: "header", x: 0, y: 0, width: 100, height: 9, color: "from-slate-400/30 to-slate-500/30", label: "Admin Header" },
      { type: "sidebar", x: 0, y: 9, width: 16, height: 91, color: "from-gray-100 to-transparent", label: "Navigation" },
      { type: "card", x: 20, y: 13, width: 36, height: 20, color: "from-blue-500/15 to-indigo-500/15", label: "Active Model Card" },
      { type: "card", x: 59, y: 13, width: 36, height: 20, color: "from-green-500/15 to-emerald-500/15", label: "System Health" },
      { type: "text", x: 20, y: 38, width: 75, height: 4, color: "from-gray-100 to-transparent", label: "Section Title" },
      { type: "card", x: 20, y: 44, width: 22, height: 22, color: "from-cyan-500/10 to-blue-500/10", label: "Agent Card 1" },
      { type: "card", x: 44, y: 44, width: 22, height: 22, color: "from-purple-500/10 to-pink-500/10", label: "Agent Card 2" },
      { type: "card", x: 68, y: 44, width: 22, height: 22, color: "from-amber-500/10 to-orange-500/10", label: "Agent Card 3" },
      { type: "card", x: 20, y: 70, width: 36, height: 22, color: "from-green-500/10 to-teal-500/10", label: "Configuration" },
      { type: "table", x: 59, y: 70, width: 36, height: 22, color: "from-gray-100 to-transparent", label: "Logs Table" },
    ]
  },
  {
    id: "model-selector",
    name: "Model Selector Dropdown",
    category: "AI Chat",
    description: "Expandable model picker with free/premium tiers and search",
    elements: [
      { type: "header", x: 0, y: 0, width: 100, height: 8, color: "from-blue-600/25 to-purple-600/25" },
      { type: "card", x: 65, y: 2, width: 30, height: 4, color: "from-gray-100 to-gray-50", label: "Model Picker Trigger" },
      { type: "card", x: 55, y: 14, width: 42, height: 82, color: "from-blue-100/80 to-purple-100/80", label: "Dropdown Menu" },
      { type: "text", x: 58, y: 17, width: 36, height: 3, color: "from-green-200/60 to-green-300/60", label: "Free Models Section" },
      { type: "text", x: 58, y: 22, width: 36, height: 4, color: "from-gray-100 to-gray-50", label: "Free Model 1" },
      { type: "text", x: 58, y: 27, width: 36, height: 4, color: "from-white/10 to-white/5", label: "Free Model 2" },
      { type: "text", x: 58, y: 32, width: 36, height: 4, color: "from-white/10 to-white/5", label: "Free Model 3" },
      { type: "text", x: 58, y: 38, width: 36, height: 3, color: "from-pink-200/60 to-pink-300/60", label: "Premium Models Section" },
      { type: "text", x: 58, y: 43, width: 36, height: 4, color: "from-gray-100 to-gray-50", label: "Premium Model 1" },
      { type: "text", x: 58, y: 48, width: 36, height: 4, color: "from-gray-100 to-gray-50", label: "Premium Model 2" },
      { type: "text", x: 58, y: 53, width: 36, height: 4, color: "from-gray-100 to-gray-50", label: "Premium Model 3" },
      { type: "text", x: 58, y: 58, width: 36, height: 4, color: "from-gray-100 to-gray-50", label: "Premium Model 4" },
      { type: "text", x: 58, y: 63, width: 36, height: 4, color: "from-gray-100 to-gray-50", label: "Premium Model 5" },
    ]
  },
  {
    id: "data-sources",
    name: "Data Source Connectors",
    category: "Admin",
    description: "Connected data sources management with sync status",
    elements: [
      { type: "header", x: 0, y: 0, width: 100, height: 7, color: "from-emerald-600/30 to-teal-600/30" },
      { type: "card", x: 3, y: 11, width: 29, height: 35, color: "from-blue-500/10 to-indigo-500/10", label: "Confluence" },
      { type: "card", x: 35, y: 11, width: 29, height: 35, color: "from-amber-500/10 to-orange-500/10", label: "Jira" },
      { type: "card", x: 67, y: 11, width: 29, height: 35, color: "from-gray-500/10 to-slate-500/10", label: "GitHub" },
      { type: "card", x: 3, y: 50, width: 29, height: 35, color: "from-cyan-500/10 to-teal-500/10", label: "Databases" },
      { type: "card", x: 35, y: 50, width: 29, height: 35, color: "from-green-500/10 to-lime-500/10", label: "On-Prem" },
      { type: "card", x: 67, y: 50, width: 29, height: 35, color: "from-orange-500/10 to-red-500/10", label: "AWS Cloud" },
    ]
  },
  {
    id: "agent-visualizer",
    name: "Multi-Agent System",
    category: "Dashboard",
    description: "Agent visualizer showing 8 specialist agents in a grid layout",
    elements: [
      { type: "header", x: 0, y: 0, width: 100, height: 7, color: "from-blue-600/25 to-purple-600/25", label: "Agent Visualizer Header" },
      { type: "card", x: 3, y: 11, width: 22, height: 28, color: "from-cyan-500/15 to-blue-500/15", label: "RAG Agent" },
      { type: "card", x: 27, y: 11, width: 22, height: 28, color: "from-green-500/15 to-emerald-500/15", label: "Code Agent" },
      { type: "card", x: 51, y: 11, width: 22, height: 28, color: "from-amber-500/15 to-orange-500/15", label: "Jira Agent" },
      { type: "card", x: 75, y: 11, width: 22, height: 28, color: "from-cyan-500/15 to-teal-500/15", label: "DB Agent" },
      { type: "card", x: 3, y: 43, width: 22, height: 28, color: "from-green-500/15 to-lime-500/15", label: "On-Prem Agent" },
      { type: "card", x: 27, y: 43, width: 22, height: 28, color: "from-orange-500/15 to-red-500/15", label: "Cloud Agent" },
      { type: "card", x: 51, y: 43, width: 22, height: 28, color: "from-pink-500/15 to-rose-500/15", label: "MCP Agent" },
      { type: "card", x: 75, y: 43, width: 22, height: 28, color: "from-blue-500/15 to-purple-500/15", label: "Supervisor" },
    ]
  },
  {
    id: "search-results",
    name: "Search Results Page",
    category: "Dashboard",
    description: "Unified search with filtered results across all data sources",
    elements: [
      { type: "header", x: 0, y: 0, width: 100, height: 7, color: "from-gray-300/50 to-gray-400/50" },
      { type: "input", x: 10, y: 11, width: 80, height: 6, color: "from-gray-100 to-gray-50", label: "Search Bar" },
      { type: "card", x: 10, y: 21, width: 55, height: 16, color: "from-blue-500/10 to-purple-500/10", label: "Search Result 1" },
      { type: "card", x: 10, y: 40, width: 55, height: 16, color: "from-amber-500/10 to-orange-500/10", label: "Search Result 2" },
      { type: "card", x: 10, y: 59, width: 55, height: 16, color: "from-green-500/10 to-emerald-500/10", label: "Search Result 3" },
      { type: "card", x: 68, y: 21, width: 28, height: 54, color: "from-gray-100 to-transparent", label: "Filter Panel" },
    ]
  },
  {
    id: "figma-templates",
    name: "Figma Design Hub",
    category: "Dashboard",
    description: "Template browser with grid view, categories, and favorites",
    elements: [
      { type: "header", x: 0, y: 0, width: 100, height: 8, color: "from-pink-600/30 to-purple-600/30", label: "Design Hub Header" },
      { type: "input", x: 3, y: 12, width: 94, height: 5, color: "from-gray-100 to-gray-50", label: "Search Bar" },
      { type: "text", x: 3, y: 20, width: 40, height: 3, color: "from-gray-100 to-transparent", label: "Category Pills" },
      { type: "card", x: 3, y: 26, width: 22, height: 34, color: "from-blue-500/10 to-purple-500/10", label: "Template 1" },
      { type: "card", x: 27, y: 26, width: 22, height: 34, color: "from-green-500/10 to-teal-500/10", label: "Template 2" },
      { type: "card", x: 51, y: 26, width: 22, height: 34, color: "from-amber-500/10 to-orange-500/10", label: "Template 3" },
      { type: "card", x: 75, y: 26, width: 22, height: 34, color: "from-pink-500/10 to-rose-500/10", label: "Template 4" },
      { type: "card", x: 3, y: 64, width: 22, height: 32, color: "from-cyan-500/10 to-blue-500/10", label: "Template 5" },
      { type: "card", x: 27, y: 64, width: 22, height: 32, color: "from-purple-500/10 to-indigo-500/10", label: "Template 6" },
      { type: "card", x: 51, y: 64, width: 22, height: 32, color: "from-emerald-500/10 to-green-500/10", label: "Template 7" },
      { type: "card", x: 75, y: 64, width: 22, height: 32, color: "from-orange-500/10 to-amber-500/10", label: "Template 8" },
    ]
  },
];

const BREAKPOINTS = [
  { name: "Desktop", width: 1280, icon: <Monitor className="w-3.5 h-3.5" /> },
  { name: "Tablet", width: 768, icon: <Tablet className="w-3.5 h-3.5" /> },
  { name: "Mobile", width: 375, icon: <Smartphone className="w-3.5 h-3.5" /> },
];

export default function FigmaScreenPreview() {
  const [selectedScreen, setSelectedScreen] = useState<ScreenPreview>(SCREEN_PREVIEWS[0]);
  const [breakpoint, setBreakpoint] = useState(0);
  const [zoom, setZoom] = useState(100);
  const [showLabels, setShowLabels] = useState(true);

  const currentBreakpoint = BREAKPOINTS[breakpoint];
  const scale = Math.min(zoom / 100, 1);

  return (
    <div className="space-y-4">
      {/* Screen Picker */}
      <div className="flex flex-wrap gap-2">
        {SCREEN_PREVIEWS.map((screen) => (
          <button
            key={screen.id}
            onClick={() => setSelectedScreen(screen)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-medium transition-all ${
              selectedScreen.id === screen.id
              ? "bg-blue-50 text-blue-700 border border-blue-200"
              : "bg-gray-100 text-gray-500 border border-gray-300 hover:text-gray-700"
            }`}
          >
            <Eye className="w-3 h-3" />
            {screen.name}
          </button>
        ))}
      </div>

      {/* Screen Details */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-gray-800">{selectedScreen.name}</h3>
          <p className="text-[10px] text-gray-500">{selectedScreen.description} · {selectedScreen.category}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[9px] text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded-full">{selectedScreen.elements.length} elements</span>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* Breakpoint selector */}
        <div className="flex gap-1 bg-gray-100 rounded-lg p-0.5 border border-gray-200">
          {BREAKPOINTS.map((bp, i) => (
            <button
              key={bp.name}
              onClick={() => setBreakpoint(i)}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-md text-[10px] font-medium transition-all ${
                breakpoint === i
                  ?"bg-white text-gray-900 shadow-sm border border-gray-300"
              : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {bp.icon}
              {bp.name}
              <span className="text-[8px] text-gray-400 ml-0.5">{bp.width}px</span>
            </button>
          ))}
        </div>

        <div className="h-4 w-px bg-gray-200" />

        {/* Zoom controls */}
        <div className="flex items-center gap-1">
          <button
            onClick={() => setZoom(Math.max(50, zoom - 10))}
            className="p-1 rounded text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition"
          >
            <Minus className="w-3 h-3" />
          </button>
          <span className="text-[10px] text-gray-600 w-8 text-center">{zoom}%</span>
          <button
            onClick={() => setZoom(Math.min(150, zoom + 10))}
            className="p-1 rounded text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition"
          >
            <Plus className="w-3 h-3" />
          </button>
        </div>

        <div className="h-4 w-px bg-gray-200" />

        {/* Toggle labels */}
        <button
          onClick={() => setShowLabels(!showLabels)}
          className={`flex items-center gap-1 px-2 py-1 rounded text-[10px] transition ${
            showLabels ? "text-blue-700 bg-blue-50" : "text-gray-500 hover:text-gray-800"
          }`}
        >
          <Eye className="w-3 h-3" />
          Labels
        </button>

        {/* Aspect ratio info */}
        <span className="text-[9px] text-gray-400 ml-auto">
          {selectedScreen.name} · {currentBreakpoint.width}×{(currentBreakpoint.width * 0.75).toFixed(0)} · Figma Preview
        </span>
      </div>

      {/* Preview Container */}
      <div className="flex justify-center overflow-x-auto py-4 bg-gray-200/30 rounded-2xl border border-gray-300">
        <div
          className="relative rounded-2xl border border-gray-300 overflow-hidden bg-gradient-to-br from-gray-100 via-gray-50 to-gray-100 shadow-2xl transition-all duration-300"
          style={{
            width: currentBreakpoint.width * scale,
            height: currentBreakpoint.width * 0.75 * scale,
            minWidth: 300,
            maxHeight: 800,
          }}
        >
          {/* Screen Border */}
          <div className="absolute inset-0 rounded-2xl border border-gray-200/50 pointer-events-none z-10" />

          {/* Elements */}
          {selectedScreen.elements.map((el, i) => {
            const left = (el.x / 100) * currentBreakpoint.width * scale;
            const top = (el.y / 100) * currentBreakpoint.width * 0.75 * scale;
            const w = (el.width / 100) * currentBreakpoint.width * scale;
            const h = (el.height / 100) * currentBreakpoint.width * 0.75 * scale;

            const variantStyles: Record<string, string> = {
              primary: "border-blue-200 bg-blue-50",
              secondary: "border-purple-200 bg-purple-50",
              success: "border-green-200 bg-green-50",
              warning: "border-amber-200 bg-amber-50",
              danger: "border-red-200 bg-red-50",
              info: "border-cyan-200 bg-cyan-50",
            };

            const baseStyle = el.variant ? variantStyles[el.variant] : "border-gray-200 bg-gray-50";

            return (
              <div
                key={i}
                className={`absolute rounded-lg border ${baseStyle} bg-gradient-to-br ${el.color} backdrop-blur-sm transition-all duration-200 hover:border-blue-300 hover:bg-blue-50 group`}
                style={{
                  left,
                  top,
                  width: w,
                  height: h,
                  minWidth: 4,
                  minHeight: 4,
                }}
              >
                {/* Element type badge */}
                <div className="absolute -top-2 -left-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-[7px] font-mono bg-blue-100 text-blue-700 px-1 rounded border border-blue-300">
                    {el.type}
                  </span>
                </div>

                {/* Label */}
                {showLabels && el.label && h > 12 && (
                  <div className="flex items-center justify-center h-full px-1">
                    <span className="text-[8px] text-gray-500 text-center leading-tight truncate">
                      {el.label}
                    </span>
                  </div>
                )}
              </div>
            );
          })}

          {/* Resolution Badge */}
          <div className="absolute bottom-2 right-2 z-10">
            <span className="text-[7px] font-mono text-gray-400 bg-gray-200 px-1.5 py-0.5 rounded border border-gray-300">
              {currentBreakpoint.width}×{(currentBreakpoint.width * 0.75).toFixed(0)}
            </span>
          </div>
        </div>
      </div>

      {/* Screen info footer */}
      <div className="flex items-center justify-center gap-4 text-[9px] text-gray-400">
        <span>Hover elements to see type</span>
        <span>·</span>
        <span>Switch between Desktop/Tablet/Mobile</span>
        <span>·</span>
        <span>All 8 screen templates shown above</span>
      </div>
    </div>
  );
}
