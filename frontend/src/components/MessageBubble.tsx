import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { ChatMessage } from "../types";
import { Brain, User, FileText, BarChart3, GitBranch, Database, Server, Cloud, Code2, Network, Sparkles, Copy, ThumbsUp, ThumbsDown, RotateCw, Check } from "lucide-react";

interface Props {
  message: ChatMessage;
  onRegenerate?: () => void;
}

const TYPE_CONFIG: Record<string, { icon: React.ReactNode; color: string; bg: string; border: string }> = {
  doc: { icon: <FileText className="w-3 h-3" />, color: "text-blue-600", bg: "bg-blue-50", border: "border-blue-200" },
  diagram: { icon: <Network className="w-3 h-3" />, color: "text-purple-600", bg: "bg-purple-50", border: "border-purple-200" },
  code: { icon: <Code2 className="w-3 h-3" />, color: "text-green-600", bg: "bg-green-50", border: "border-green-200" },
  jira: { icon: <BarChart3 className="w-3 h-3" />, color: "text-amber-600", bg: "bg-amber-50", border: "border-amber-200" },
  db: { icon: <Database className="w-3 h-3" />, color: "text-cyan-600", bg: "bg-cyan-50", border: "border-cyan-200" },
  onprem: { icon: <Server className="w-3 h-3" />, color: "text-green-600", bg: "bg-green-50", border: "border-green-200" },
  cloud: { icon: <Cloud className="w-3 h-3" />, color: "text-orange-600", bg: "bg-orange-50", border: "border-orange-200" },
  general: { icon: <Sparkles className="w-3 h-3" />, color: "text-blue-600", bg: "bg-blue-50", border: "border-blue-200" },
  multi: { icon: <Network className="w-3 h-3" />, color: "text-pink-600", bg: "bg-pink-50", border: "border-pink-200" },
};

export default function MessageBubble({ message, onRegenerate }: Props) {
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null);
  const isUser = message.role === "user";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  if (isUser) {
    return (
      <div className="flex items-start gap-3 justify-end">
        <div className="bg-gradient-to-br from-blue-50 to-purple-50 border border-blue-200 rounded-2xl rounded-br-md px-4 py-2.5 text-sm text-gray-800 shadow-sm max-w-full">
          {message.content}
        </div>
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shrink-0 shadow-lg shadow-blue-600/20">
          <User className="w-4 h-4 text-white" />
        </div>
      </div>
    );
  }

  const qtype = message.queryType || "general";
  const cfg = TYPE_CONFIG[qtype] || TYPE_CONFIG.general;

  return (
    <div className="flex items-start gap-3 group">
      <div className={`w-8 h-8 rounded-xl ${cfg.bg} ${cfg.border} border flex items-center justify-center shrink-0`}>
        <span className={cfg.color}>{cfg.icon}</span>
      </div>
      <div className="flex-1 min-w-0">
        {/* Meta bar */}
        <div className="flex items-center gap-2 mb-2">
          <span className={`text-xs font-semibold ${cfg.color}`}>
            EnterpriseMind
            {message.queryType && (
              <span className="text-gray-600 ml-1.5">· {qtype}</span>
            )}
          </span>
          {message.contextCount && !message.isStreaming && (
            <div className="flex items-center gap-1.5">
              {Object.entries(message.contextCount)
                .filter(([_, v]) => v > 0)
                .map(([k, v]) => (
                  <span key={k} className="text-[10px] text-gray-600 bg-gray-100 px-1.5 py-0.5 rounded-full">
                    {k}: {v}
                  </span>
                ))}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-md px-4 py-3 shadow-sm">
          {message.isStreaming && !message.content ? (
            <div className="flex items-center gap-2 py-2">
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-400/60 pulse-dot" />
                <div className="w-1.5 h-1.5 rounded-full bg-purple-400/60 pulse-dot" />
                <div className="w-1.5 h-1.5 rounded-full bg-pink-400/60 pulse-dot" />
              </div>
              <span className="text-sm text-gray-600">Generating response...</span>
            </div>
          ) : (
            <>
              <div className="markdown-content text-sm text-gray-800 leading-relaxed">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {message.content}
                </ReactMarkdown>
              </div>
              {/* Action buttons — visible on hover, below the content */}
              {!message.isStreaming && message.content && (
                <div className="flex items-center gap-1 mt-3 pt-2 border-t border-gray-200 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  {/* Copy */}
                  <button
                    onClick={handleCopy}                    className="p-1.5 rounded-lg text-gray-600 hover:text-gray-700 hover:bg-gray-100 transition"
                    title="Copy response">
                    {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>

                  {/* Thumbs up */}
                  <button
                    onClick={() => setFeedback(feedback === "up" ? null : "up")}
                    className={`p-1.5 rounded-lg transition ${
                      feedback === "up"
                        ? "text-green-600 bg-green-50"
                        : "text-gray-600 hover:text-gray-700 hover:bg-gray-100"
                    }`}
                    title="Good response"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                  </button>

                  {/* Thumbs down */}
                  <button
                    onClick={() => setFeedback(feedback === "down" ? null : "down")}
                    className={`p-1.5 rounded-lg transition ${
                      feedback === "down"
                        ? "text-red-600 bg-red-50"
                        : "text-gray-600 hover:text-gray-700 hover:bg-gray-100"
                    }`}
                    title="Bad response"
                  >
                    <ThumbsDown className="w-3.5 h-3.5" />
                  </button>

                  {/* Regenerate */}
                  {onRegenerate && (
                    <button
                      onClick={onRegenerate}
                      className="p-1.5 rounded-lg text-gray-600 hover:text-gray-700 hover:bg-gray-100 transition ml-auto"
                      title="Regenerate response"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Thinking indicator below content during streaming */}
        {message.isStreaming && message.content && (
          <div className="flex items-center gap-2 mt-1 ml-1 animate-fadeIn">
            <div className="flex gap-0.5">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-400/60 pulse-dot" />
              <div className="w-1.5 h-1.5 rounded-full bg-purple-400/60 pulse-dot" />
              <div className="w-1.5 h-1.5 rounded-full bg-pink-400/60 pulse-dot" />
            </div>
            <span className="text-[11px] text-gray-600 font-medium">Thinking across knowledge sources...</span>
          </div>
        )}
      </div>
    </div>
  );
}
