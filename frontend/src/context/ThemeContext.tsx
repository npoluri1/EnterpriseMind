import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export interface Theme {
  id: string;
  label: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    bg: string;
    surface: string;
    border: string;
    text: string;
    textMuted: string;
    gradientFrom: string;
    gradientTo: string;
    gradientFromRgb: string;
    gradientToRgb: string;
  };
}

const themes: Theme[] = [
  {
    id: "default",
    label: "Default",
    colors: {
      primary: "#5b7cfa",
      secondary: "#8b6cf6",
      accent: "#16a34a",
      bg: "#f0f0f3",
      surface: "#ffffff",
      border: "rgba(0,0,0,0.1)",
      text: "#111827",
      textMuted: "#6b7280",
      gradientFrom: "#5b7cfa",
      gradientTo: "#8b6cf6",
      gradientFromRgb: "91,124,250",
      gradientToRgb: "139,108,246",
    },
  },
  {
    id: "ocean",
    label: "Ocean",
    colors: {
      primary: "#0ea5e9",
      secondary: "#06b6d4",
      accent: "#10b981",
      bg: "#ecfeff",
      surface: "#ffffff",
      border: "rgba(14,165,233,0.15)",
      text: "#0c4a6e",
      textMuted: "#64748b",
      gradientFrom: "#0ea5e9",
      gradientTo: "#06b6d4",
      gradientFromRgb: "14,165,233",
      gradientToRgb: "6,182,212",
    },
  },
  {
    id: "sunset",
    label: "Sunset",
    colors: {
      primary: "#f97316",
      secondary: "#e11d48",
      accent: "#f59e0b",
      bg: "#fff7ed",
      surface: "#ffffff",
      border: "rgba(249,115,22,0.15)",
      text: "#7c2d12",
      textMuted: "#78716c",
      gradientFrom: "#f97316",
      gradientTo: "#e11d48",
      gradientFromRgb: "249,115,22",
      gradientToRgb: "225,29,72",
    },
  },
  {
    id: "forest",
    label: "Forest",
    colors: {
      primary: "#22c55e",
      secondary: "#14b8a6",
      accent: "#84cc16",
      bg: "#f0fdf4",
      surface: "#ffffff",
      border: "rgba(34,197,94,0.15)",
      text: "#14532d",
      textMuted: "#6b7280",
      gradientFrom: "#22c55e",
      gradientTo: "#14b8a6",
      gradientFromRgb: "34,197,94",
      gradientToRgb: "20,184,166",
    },
  },
  {
    id: "midnight",
    label: "Midnight",
    colors: {
      primary: "#6366f1",
      secondary: "#4f46e5",
      accent: "#818cf8",
      bg: "#0f172a",
      surface: "#1e293b",
      border: "rgba(99,102,241,0.2)",
      text: "#f1f5f9",
      textMuted: "#94a3b8",
      gradientFrom: "#818cf8",
      gradientTo: "#6366f1",
      gradientFromRgb: "129,140,248",
      gradientToRgb: "99,102,241",
    },
  },
  {
    id: "cherry",
    label: "Cherry",
    colors: {
      primary: "#ec4899",
      secondary: "#dc2626",
      accent: "#f43f5e",
      bg: "#fdf2f8",
      surface: "#ffffff",
      border: "rgba(236,72,153,0.15)",
      text: "#831843",
      textMuted: "#9d174d",
      gradientFrom: "#ec4899",
      gradientTo: "#dc2626",
      gradientFromRgb: "236,72,153",
      gradientToRgb: "220,38,38",
    },
  },
  {
    id: "gold",
    label: "Gold",
    colors: {
      primary: "#d97706",
      secondary: "#ca8a04",
      accent: "#eab308",
      bg: "#fefce8",
      surface: "#ffffff",
      border: "rgba(217,119,6,0.15)",
      text: "#713f12",
      textMuted: "#a16207",
      gradientFrom: "#f59e0b",
      gradientTo: "#d97706",
      gradientFromRgb: "245,158,11",
      gradientToRgb: "217,119,6",
    },
  },
  {
    id: "lavender",
    label: "Lavender",
    colors: {
      primary: "#a78bfa",
      secondary: "#c084fc",
      accent: "#e879f9",
      bg: "#faf5ff",
      surface: "#ffffff",
      border: "rgba(167,139,250,0.15)",
      text: "#4c1d95",
      textMuted: "#7c3aed",
      gradientFrom: "#a78bfa",
      gradientTo: "#c084fc",
      gradientFromRgb: "167,139,250",
      gradientToRgb: "192,132,252",
    },
  },
];

interface ThemeContextValue {
  theme: Theme;
  themes: Theme[];
  setTheme: (id: string) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getInitialTheme(): Theme {
  if (typeof window === "undefined") return themes[0];
  const saved = localStorage.getItem("enterprisemind-theme");
  if (saved) {
    const found = themes.find((t) => t.id === saved);
    if (found) return found;
  }
  return themes[0];
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  const c = theme.colors;
  root.style.setProperty("--theme-primary", c.primary);
  root.style.setProperty("--theme-secondary", c.secondary);
  root.style.setProperty("--theme-accent", c.accent);
  root.style.setProperty("--theme-bg", c.bg);
  root.style.setProperty("--theme-surface", c.surface);
  root.style.setProperty("--theme-border", c.border);
  root.style.setProperty("--theme-text", c.text);
  root.style.setProperty("--theme-text-muted", c.textMuted);
  root.style.setProperty("--theme-gradient-from", c.gradientFrom);
  root.style.setProperty("--theme-gradient-to", c.gradientTo);
  root.style.setProperty("--theme-gradient-from-rgb", c.gradientFromRgb);
  root.style.setProperty("--theme-gradient-to-rgb", c.gradientToRgb);
  root.setAttribute("data-theme", theme.id);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const setTheme = (id: string) => {
    const found = themes.find((t) => t.id === id);
    if (found) {
      setThemeState(found);
      localStorage.setItem("enterprisemind-theme", id);
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, themes, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
