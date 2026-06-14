import React, { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ModelSelector from "./ModelSelector";
import ThemeSelector from "./ThemeSelector";
import {
  MessageSquare, Settings, Brain, Menu, X, ChevronRight,
  PanelLeftClose, PanelLeft, CheckCircle, XCircle, Server,
  Activity, Database, Cpu, Globe, Zap
} from "lucide-react";
import { getSystemHealth } from "../services/api";

interface Breadcrumb {
  label: string;
  path?: string;
}

function generateBreadcrumbs(pathname: string): Breadcrumb[] {
  const crumbs: Breadcrumb[] = [{ label: "Home", path: "/" }];
  const segments = pathname.split("/").filter(Boolean);
  let accumulated = "";
  for (const seg of segments) {
    accumulated += `/${seg}`;
    const label = seg.charAt(0).toUpperCase() + seg.slice(1);
    crumbs.push({ label, path: accumulated });
  }
  return crumbs;
}

interface NavItem {
  label: string;
  icon: React.ReactNode;
  path: string;
  matchPaths: string[];
}

const NAV_ITEMS: NavItem[] = [
  {
    label: "Chat",
    icon: <MessageSquare className="w-5 h-5" />,
    path: "/",
    matchPaths: ["/", "/chat"],
  },
  {
    label: "Admin",
    icon: <Settings className="w-5 h-5" />,
    path: "/admin",
    matchPaths: ["/admin"],
  },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarPinned, setSidebarPinned] = useState(false);
  const sidebarRef = useRef<HTMLDivElement>(null);

  // Close sidebar on outside click (mobile)
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (sidebarRef.current && !sidebarRef.current.contains(e.target as Node) && !sidebarPinned) {
        setSidebarOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [sidebarPinned]);

  // Close sidebar on route change (mobile)
  useEffect(() => {
    if (!sidebarPinned) setSidebarOpen(false);
  }, [location.pathname, sidebarPinned]);

  // Determine if sidebar should show on desktop based on pin state
  const showSidebar = sidebarPinned || sidebarOpen;
  const isLargeScreen = typeof window !== "undefined" && window.innerWidth >= 1024;

  const breadcrumbs = generateBreadcrumbs(location.pathname);

  const isActive = (item: NavItem) => {
    return item.matchPaths.includes(location.pathname);
  };

  return (
    <div className="min-h-screen bg-[#f0f0f3] text-gray-900 flex">
      {/* ── Overlay (mobile) ── */}
      {sidebarOpen && !sidebarPinned && (
        <div
          className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── Sidebar ── */}
      <aside
        ref={sidebarRef}
        className={`
          fixed lg:static inset-y-0 left-0 z-50
          w-[260px] flex flex-col
          bg-white border-r border-gray-300
          transition-all duration-300 ease-in-out
          ${showSidebar || isLargeScreen ? "translate-x-0" : "-translate-x-full lg:translate-x-0 lg:w-0 lg:overflow-hidden lg:border-r-0"}
          ${sidebarPinned ? "lg:w-[260px]" : "lg:w-[260px]"}
        `}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between h-16 px-5 border-b border-gray-300 shrink-0">
          <button
            onClick={() => { navigate("/"); setSidebarOpen(false); }}
            className="flex items-center gap-3 group"
          >
            <div className="w-9 h-9 rounded-xl flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-105" style={{ background: "linear-gradient(135deg, var(--theme-gradient-from), var(--theme-gradient-to))", boxShadow: "0 4px 14px rgba(var(--theme-gradient-from-rgb), 0.2)" }}>
              <Brain className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-gray-900 tracking-tight leading-none">
                Know<span className="gradient-text">IQ</span>
              </h1>
              <div className="flex items-center gap-1.5 mt-0.5">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 pulse-dot" />
                <span className="text-[9px] text-green-600 font-medium">Enterprise AI</span>
              </div>
            </div>
          </button>
          {/* Close sidebar (mobile) */}
          <button
            onClick={() => { setSidebarOpen(false); setSidebarPinned(false); }}
            className="lg:hidden p-1.5 rounded-lg text-gray-600 hover:text-gray-700 hover:bg-gray-100 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <div className="text-[10px] font-semibold text-gray-600 uppercase tracking-widest px-3 pb-2">
            Main Menu
          </div>
          {NAV_ITEMS.map((item) => {
            const active = isActive(item);
            return (
              <button
                key={item.label}
                onClick={() => {
                  navigate(item.path);
                  if (!sidebarPinned) setSidebarOpen(false);
                }}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
                  transition-all duration-200 relative group
                  ${active
                    ? "text-gray-900 shadow-sm"
                    : "text-gray-600 hover:text-gray-700 hover:bg-gray-100 border border-transparent"
                  }
                  ${active ? "nav-item-active" : ""}
                  }
                `}
              >
                {/* Active indicator bar */}
                {active && (
                  <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-6 rounded-full" style={{ background: "linear-gradient(to bottom, var(--theme-gradient-from), var(--theme-gradient-to))", boxShadow: "0 0 6px rgba(var(--theme-gradient-from-rgb),0.2)" }} />
                )}
                <span className={`transition-colors ${active ? "text-theme-primary" : "text-gray-600 group-hover:text-gray-600"}`} style={active ? { color: "var(--theme-primary)" } : {}}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
                {active && (
                  <span className="ml-auto text-[9px] px-1.5 py-0.5 rounded-full border" style={{ color: "var(--theme-primary)", backgroundColor: "color-mix(in srgb, var(--theme-primary) 10%, white)", borderColor: "color-mix(in srgb, var(--theme-primary) 30%, transparent)" }}>
                    Active
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="px-4 py-4 shrink-0 border-t border-gray-300">
          {/* Pin toggle (desktop) */}
          <button
            onClick={() => setSidebarPinned(!sidebarPinned)}
            className="hidden lg:flex w-full items-center gap-2 px-3 py-2 rounded-lg text-[10px] text-gray-600 hover:text-gray-600 hover:bg-gray-100 transition mb-2"
            title={sidebarPinned ? "Unpin sidebar" : "Pin sidebar"}
          >
            {sidebarPinned ? <PanelLeftClose className="w-3 h-3" /> : <PanelLeft className="w-3 h-3" />}
            {sidebarPinned ? "Collapse" : "Pin sidebar"}
          </button>
          <div className="text-[9px] text-gray-600 text-center leading-relaxed">
            EnterpriseMind v2.0<br />
            <span className="text-gray-600">Enterprise Knowledge Intelligence</span>
          </div>
        </div>
      </aside>

      {/* ── Main Content Area ── */}
      <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${showSidebar && sidebarPinned ? "lg:ml-0" : ""}`}>
        {/* ── Top Header Bar ── */}
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-xl border-b border-gray-300">
          <div className="flex items-center justify-between h-14 px-4 lg:px-6">
            {/* Left: Hamburger + Breadcrumbs */}
            <div className="flex items-center gap-3 min-w-0">
              {/* Hamburger */}
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 rounded-lg text-gray-600 hover:text-gray-800 hover:bg-gray-100 transition"
                aria-label="Open sidebar"
              >
                <Menu className="w-5 h-5" />
              </button>

              {/* Sidebar toggle (desktop) */}
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="hidden lg:flex p-1.5 rounded-lg text-gray-600 hover:text-gray-700 hover:bg-gray-100 transition"
                aria-label="Toggle sidebar"
              >
                <PanelLeft className="w-4 h-4" />
              </button>

              {/* Breadcrumbs */}
              <nav className="flex items-center gap-1.5 text-xs text-gray-600 min-w-0 overflow-x-auto" aria-label="Breadcrumb">
                {breadcrumbs.map((crumb, i) => (
                  <React.Fragment key={crumb.label}>
                    {i > 0 && (
                      <ChevronRight className="w-3 h-3 text-gray-300 shrink-0" />
                    )}
                    {i < breadcrumbs.length - 1 && crumb.path ? (
                      <button
                        onClick={() => navigate(crumb.path!)}
                        className="hover:text-gray-700 transition whitespace-nowrap shrink-0"
                      >
                        {crumb.label}
                      </button>
                    ) : (
                      <span className="text-gray-700 font-medium truncate max-w-[200px]">
                        {crumb.label}
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </nav>
            </div>

            {/* Right: Theme + Status + Model Selector */}
            <div className="flex items-center gap-3 shrink-0">
              <SystemStatusIndicator />
              <ThemeSelector />
              <ModelSelector />
            </div>
          </div>
        </header>

        {/* ── Main Content ── */}
        <div className="flex-1 flex flex-col">
          {children}
        </div>

        {/* ── Footer ── */}
        <footer className="py-3">
          <div className="px-4 lg:px-6">
            <div className="flex items-center justify-between">
              <p className="text-[10px] text-gray-600">
                EnterpriseMind — Multi-Agent · RAG · MCP · VectorDB
              </p>
              <div className="flex items-center gap-3 text-[9px] text-gray-600">
                <button
                  onClick={() => navigate("/")}
                  className="hover:text-gray-700 transition"
                >
                  Chat
                </button>
                <span>·</span>
                <button
                  onClick={() => navigate("/admin")}
                  className="hover:text-gray-700 transition"
                >
                  Admin
                </button>
              </div>
            </div>
          </div>
        </footer>
      </div>

      {/* ── Mobile Bottom Nav ── */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-300 safe-area-bottom">
        <div className="flex items-center justify-around h-14 px-2">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item);
            return (
              <button
                key={item.label}
                onClick={() => navigate(item.path)}
                className={`flex flex-col items-center gap-0.5 px-4 py-1.5 rounded-lg transition-all duration-200 ${
                  active
                    ? "text-theme-primary"
                    : "text-gray-600 hover:text-gray-600"
                }`}
              >
                <span className={active ? "drop-shadow-theme" : ""}>
                  {item.icon}
                </span>
                <span className="text-[9px] font-medium">{item.label}</span>
                {active && (
                  <div className="w-4 h-0.5 rounded-full mt-0.5" style={{ background: "linear-gradient(90deg, var(--theme-gradient-from), var(--theme-gradient-to))" }} />
                )}
              </button>
            );
          })}
        </div>
      </nav>
      {/* Spacer for bottom nav on mobile */}
      <div className="lg:hidden h-14" />
    </div>
  );
}

function SystemStatusIndicator() {
  const [health, setHealth] = useState<{ status: string; services: Record<string, { status: string; latency_ms?: number }> } | null>(null);
  const [open, setOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getSystemHealth()
      .then(setHealth)
      .catch(() => setHealth(null));
  }, [refreshKey]);

  // Auto-refresh every 30s
  useEffect(() => {
    const interval = setInterval(() => setRefreshKey(k => k + 1), 30000);
    return () => clearInterval(interval);
  }, []);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const allHealthy = health && Object.values(health.services || {}).every(s => s.status === "healthy");
  const total = health ? Object.keys(health.services || {}).length : 0;
  const healthy = health ? Object.values(health.services || {}).filter(s => s.status === "healthy").length : 0;

  const SERVICE_ICONS: Record<string, React.ReactNode> = {
    llm: <Cpu className="w-3 h-3" />,
    vector: <Database className="w-3 h-3" />,
    graph: <Globe className="w-3 h-3" />,
    database: <Database className="w-3 h-3" />,
    cache: <Zap className="w-3 h-3" />,
    embeddings: <Activity className="w-3 h-3" />,
    api: <Server className="w-3 h-3" />,
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="hidden sm:flex items-center gap-1.5 text-[10px] font-medium transition-all hover:opacity-80"
        title={health ? `${healthy}/${total} services healthy` : "System status unavailable"}
      >
        <div className={`w-1.5 h-1.5 rounded-full ${allHealthy ? "bg-green-500 pulse-dot" : health ? "bg-amber-500 pulse-dot" : "bg-gray-400"}`} />
        <span className={`hidden md:inline ${allHealthy ? "text-green-600" : health ? "text-amber-600" : "text-gray-500"}`}>
          {health ? `${healthy}/${total} Online` : "Loading..."}
        </span>
      </button>

      {/* Dropdown popover */}
      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-2 z-40 w-[260px] animate-fade-in" onClick={(e) => e.stopPropagation()}>
            <div className="bg-white rounded-xl border border-gray-200 shadow-2xl overflow-hidden">
              {/* Header */}
              <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                <div className="flex items-center gap-2">
                  <div className={`w-2.5 h-2.5 rounded-full ${allHealthy ? "bg-green-500" : health ? "bg-amber-500" : "bg-gray-400"}`} />
                  <span className="text-xs font-bold text-gray-900">
                    {allHealthy ? "All Systems Online" : health ? `${healthy}/${total} Services Up` : "Status Unknown"}
                  </span>
                </div>
                <p className="text-[9px] text-gray-500 mt-1">Auto-refreshes every 30s</p>
              </div>

              {/* Service list */}
              <div className="p-2 max-h-[280px] overflow-y-auto space-y-1">
                {health ? (
                  Object.entries(health.services || {}).map(([name, info]) => (
                    <div key={name} className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-gray-50 transition">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-500">{SERVICE_ICONS[name] || <Server className="w-3 h-3" />}</span>
                        <span className="text-[11px] font-medium text-gray-700 capitalize">{name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {info.latency_ms && (
                          <span className="text-[8px] text-gray-400">{info.latency_ms}ms</span>
                        )}
                        <span className={`flex items-center gap-1 text-[9px] font-medium ${
                          info.status === "healthy" ? "text-green-600" : "text-red-600"
                        }`}>
                          {info.status === "healthy" ? (
                            <CheckCircle className="w-3 h-3" />
                          ) : (
                            <XCircle className="w-3 h-3" />
                          )}
                          {info.status}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex flex-col items-center py-6 text-center">
                    <Server className="w-6 h-6 text-gray-300 mb-2" />
                    <p className="text-[11px] text-gray-500">No backend connection</p>
                    <p className="text-[9px] text-gray-400 mt-1">Start the backend server to see status</p>
                  </div>
                )}
              </div>

              {/* Refresh button */}
              <div className="px-3 py-2 border-t border-gray-100 bg-gray-50">
                <button
                  onClick={() => setRefreshKey(k => k + 1)}
                  className="w-full text-[9px] text-blue-600 hover:text-blue-700 font-medium text-center"
                >
                  Refresh Status
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
