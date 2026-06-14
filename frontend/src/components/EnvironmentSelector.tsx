import React from "react";

interface Props {
  selected: string;
  onChange: (env: string) => void;
}

const ENVIRONMENTS = [
  { id: "all", label: "🌐 All", color: "bg-gray-100 text-gray-600" },
  { id: "dev", label: "🛠️ Dev", color: "bg-green-100 text-green-700" },
  { id: "sit", label: "🧪 SIT", color: "bg-blue-100 text-blue-700" },
  { id: "ft", label: "🔬 FT", color: "bg-purple-100 text-purple-700" },
  { id: "dr", label: "🔄 DR", color: "bg-yellow-100 text-yellow-700" },
  { id: "prod", label: "🚀 Prod", color: "bg-red-100 text-red-700" },
];

export default function EnvironmentSelector({ selected, onChange }: Props) {
  return (
    <div className="flex gap-1.5 overflow-x-auto pb-1">
      {ENVIRONMENTS.map((env) => (
        <button
          key={env.id}
          onClick={() => onChange(env.id)}
          className={`text-xs px-2.5 py-1 rounded-full font-medium transition whitespace-nowrap ${
            selected === env.id
              ? `${env.color} ring-2 ring-offset-1 ring-gray-300`
              : "bg-gray-50 text-gray-400 hover:bg-gray-100"
          }`}
        >
          {env.label}
        </button>
      ))}
    </div>
  );
}
