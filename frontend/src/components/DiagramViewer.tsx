import React, { useState } from "react";
import { Maximize2, Minimize2, Download } from "lucide-react";

interface Props {
  url: string;
  title: string;
  description?: string;
}

export default function DiagramViewer({ url, title, description }: Props) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className={`bg-gray-50 border border-gray-200 rounded-lg overflow-hidden ${expanded ? "fixed inset-4 z-50" : ""}`}>
      <div className="flex items-center justify-between px-3 py-2 bg-gray-100 border-b border-gray-200">
        <span className="text-xs font-medium text-gray-600 truncate">{title}</span>
        <div className="flex gap-1">
          <button
            onClick={() => setExpanded(!expanded)}
            className="p-1 hover:bg-gray-200 rounded"
            title={expanded ? "Minimize" : "Expand"}
          >
            {expanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1 hover:bg-gray-200 rounded"
            title="Download"
          >
            <Download className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
      {description && (
        <div className="px-3 py-2 text-xs text-gray-500 bg-white border-b border-gray-100">
          {description}
        </div>
      )}
      <div className={`flex items-center justify-center ${expanded ? "h-[calc(100%-80px)]" : "max-h-96"}`}>
        <img
          src={url}
          alt={title}
          className="max-w-full max-h-full object-contain p-2"
          onError={(e) => {
            (e.target as HTMLImageElement).style.display = "none";
          }}
        />
      </div>
    </div>
  );
}
