import React, { useState } from "react";
import { Copy, Check, ChevronDown, ChevronRight, FileCode } from "lucide-react";

interface Props {
  code: string;
  language?: string;
  filename?: string;
  repo?: string;
  url?: string;
}

export default function CodeBlock({ code, language = "", filename, repo, url }: Props) {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const lines = code.split("\n");
  const isLong = lines.length > 20;
  const displayCode = isLong && !expanded ? lines.slice(0, 15).join("\n") + "\n/* ... truncated ... */" : code;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-gray-900 rounded-lg border border-gray-700 overflow-hidden text-sm">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-gray-800 border-b border-gray-700">
        <div className="flex items-center gap-2 min-w-0">
          <FileCode className="w-3.5 h-3.5 text-gray-400 shrink-0" />
          {filename && <span className="text-xs text-gray-300 truncate">{filename}</span>}
          {language && <span className="text-xs bg-gray-700 text-gray-400 px-1.5 py-0.5 rounded">{language}</span>}
          {repo && <span className="text-xs text-gray-500 truncate">{repo}</span>}
        </div>
        <div className="flex gap-1 shrink-0">
          {url && (
            <a href={url} target="_blank" className="p-1 hover:bg-gray-700 rounded text-xs text-gray-400" title="Open in repo">
              ↗
            </a>
          )}
          <button onClick={handleCopy} className="p-1 hover:bg-gray-700 rounded" title="Copy code">
            {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5 text-gray-400" />}
          </button>
        </div>
      </div>
      {/* Code */}
      <pre className="p-3 overflow-x-auto text-xs leading-relaxed text-gray-200 font-mono">
        <code>{displayCode}</code>
      </pre>
      {isLong && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center justify-center gap-1 w-full py-1.5 bg-gray-800 text-gray-400 text-xs hover:bg-gray-750"
        >
          {expanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
          {expanded ? "Show less" : `Show all ${lines.length} lines`}
        </button>
      )}
    </div>
  );
}
