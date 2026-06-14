import { useState, useRef, useEffect } from "react";
import { useTheme } from "../context/ThemeContext";
import { Palette, Check } from "lucide-react";

export default function ThemeSelector() {
  const { theme, themes, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[10px] font-medium text-gray-600 hover:text-gray-700 hover:bg-gray-100 transition"
        title="Change theme colors"
      >
        <Palette className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">{theme.label}</span>
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-2 z-40 w-[220px] animate-fadeIn">
            <div className="bg-white rounded-xl border border-gray-200 shadow-2xl overflow-hidden">
              <div className="px-3 py-2 border-b border-gray-100">
                <span className="text-[10px] font-semibold text-gray-700 uppercase tracking-wider">
                  Color Theme
                </span>
              </div>
              <div className="p-1.5 space-y-0.5">
                {themes.map((t) => {
                  const active = t.id === theme.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => { setTheme(t.id); setOpen(false); }}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left transition ${
                        active ? "bg-blue-50" : "hover:bg-gray-50"
                      }`}
                    >
                      <div className="flex gap-0.5 shrink-0">
                        <div
                          className="w-4 h-4 rounded-full border border-white/50 shadow-sm"
                          style={{ background: t.colors.gradientFrom }}
                        />
                        <div
                          className="w-4 h-4 rounded-full border border-white/50 shadow-sm -ml-1.5"
                          style={{ background: t.colors.gradientTo }}
                        />
                      </div>
                      <span className={`text-xs ${active ? "font-semibold text-gray-900" : "text-gray-700"}`}>
                        {t.label}
                      </span>
                      {active && <Check className="w-3 h-3 text-blue-600 ml-auto shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
