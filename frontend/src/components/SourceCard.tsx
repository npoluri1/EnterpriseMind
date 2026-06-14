import React from "react";
import type { Source } from "../types";
import { ExternalLink, FileText, BarChart3, GitBranch, Database, Server, Cloud, Code2, Network } from "lucide-react";

interface Props {
  source: Source;
}

const TYPE_STYLES: Record<string, { icon: React.ReactNode; border: string; bg: string; badge: string }> = {
  "confluence": {
    icon: <FileText className="w-3 h-3" />,
    border: "border-l-blue-500/40",
    bg: "bg-blue-500/5",
    badge: "bg-blue-50 text-blue-700",
  },
  "jira": {
    icon: <BarChart3 className="w-3 h-3" />,
    border: "border-l-amber-500/40",
    bg: "bg-amber-500/5",
    badge: "bg-amber-50 text-amber-700",
  },
  "github": {
    icon: <GitBranch className="w-3 h-3" />,
    border: "border-l-green-500/40",
    bg: "bg-green-500/5",
    badge: "bg-green-50 text-green-700",
  },
  "gitlab": {
    icon: <GitBranch className="w-3 h-3" />,
    border: "border-l-orange-500/40",
    bg: "bg-orange-500/5",
    badge: "bg-orange-50 text-orange-700",
  },
  "database": {
    icon: <Database className="w-3 h-3" />,
    border: "border-l-cyan-500/40",
    bg: "bg-cyan-500/5",
    badge: "bg-cyan-50 text-cyan-700",
  },
  "onprem": {
    icon: <Server className="w-3 h-3" />,
    border: "border-l-green-500/40",
    bg: "bg-green-500/5",
    badge: "bg-green-50 text-green-700",
  },
  "cloud_aws": {
    icon: <Cloud className="w-3 h-3" />,
    border: "border-l-orange-500/40",
    bg: "bg-orange-500/5",
    badge: "bg-orange-50 text-orange-700",
  },
  "cloud_azure": {
    icon: <Cloud className="w-3 h-3" />,
    border: "border-l-blue-500/40",
    bg: "bg-blue-500/5",
    badge: "bg-blue-50 text-blue-700",
  },
  "cloud_gcp": {
    icon: <Cloud className="w-3 h-3" />,
    border: "border-l-cyan-500/40",
    bg: "bg-cyan-500/5",
    badge: "bg-cyan-50 text-cyan-700",
  },
  "knowledge_graph": {
    icon: <Network className="w-3 h-3" />,
    border: "border-l-purple-500/40",
    bg: "bg-purple-500/5",
    badge: "bg-purple-50 text-purple-700",
  },
};

export default function SourceCard({ source }: Props) {
  const typeKey = Object.keys(TYPE_STYLES).find(
    (k) => source.type?.toLowerCase().includes(k)
  );
  const style = typeKey ? TYPE_STYLES[typeKey] : {
    icon: <FileText className="w-3 h-3" />,
    border: "border-l-gray-300",
    bg: "bg-gray-50",
    badge: "bg-gray-100 text-gray-600",
  };

  return (
    <a
      href={source.url || "#"}
      target={source.url ? "_blank" : undefined}
      rel={source.url ? "noopener noreferrer" : undefined}
      className={`block border-l-2 ${style.border} ${style.bg} rounded-r-lg px-3 py-2 text-sm hover:bg-gray-100 transition-all duration-200 group min-w-[200px]`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`${style.badge} p-0.5 rounded`}>
            {style.icon}
          </span>
          <span className="text-xs text-gray-600 font-medium truncate">{source.type}</span>
          <span className="text-xs text-gray-600 truncate">{source.title}</span>
        </div>
        {source.url && (
          <ExternalLink className="w-3 h-3 text-gray-600 group-hover:text-gray-700 transition shrink-0" />
        )}
      </div>
      {source.relevance > 0 && (
        <div className="flex items-center gap-2 mt-1">
          <div className="flex-1 h-1 bg-gray-50 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"
              style={{ width: `${Math.min(source.relevance * 100, 100)}%` }}
            />
          </div>
          <span className="text-[10px] text-gray-600 font-medium">
            {(source.relevance * 100).toFixed(0)}%
          </span>
        </div>
      )}
      {source.content_preview && (
        <p className="text-[10px] text-gray-600 mt-1 line-clamp-2 leading-relaxed">
          {source.content_preview}
        </p>
      )}
    </a>
  );
}
