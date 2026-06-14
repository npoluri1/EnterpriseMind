import React, { useState, useEffect } from "react";
import {
  Database, Globe, Github, Code2, Server, Cloud, Shield, Check, X, Loader2,
  RefreshCw, Link, Settings
} from "lucide-react";

const CONNECTOR_TYPES = [
  {
    id: "confluence", name: "Confluence", icon: <Globe className="w-5 h-5" />,
    color: "from-blue-500 to-blue-700", desc: "Documentation pages, design docs, and diagrams",
    fields: [
      { key: "url", label: "Confluence URL", placeholder: "https://your-domain.atlassian.net/wiki", type: "text" },
      { key: "username", label: "Username / Email", placeholder: "user@company.com", type: "text" },
      { key: "apiToken", label: "API Token", placeholder: "Your Atlassian API token", type: "password" },
      { key: "spaces", label: "Spaces (comma-separated, or ALL)", placeholder: "ALL", type: "text" },
    ]
  },
  {
    id: "jira", name: "Jira", icon: <Code2 className="w-5 h-5" />,
    color: "from-blue-500 to-cyan-600", desc: "Tickets, epics, sprints, and issue tracking",
    fields: [
      { key: "url", label: "Jira URL", placeholder: "https://your-domain.atlassian.net", type: "text" },
      { key: "username", label: "Username / Email", placeholder: "user@company.com", type: "text" },
      { key: "apiToken", label: "API Token", placeholder: "Your Atlassian API token", type: "password" },
      { key: "projects", label: "Projects (comma-separated, or ALL)", placeholder: "ALL", type: "text" },
    ]
  },
  {
    id: "github", name: "GitHub", icon: <Github className="w-5 h-5" />,
    color: "from-gray-600 to-gray-800", desc: "Source code, PRs, workflows, and issues",
    fields: [
      { key: "token", label: "GitHub Token", placeholder: "ghp_your_personal_access_token", type: "password" },
      { key: "organization", label: "Organization (optional)", placeholder: "your-org", type: "text" },
      { key: "repos", label: "Repositories (comma-separated, or ALL)", placeholder: "ALL", type: "text" },
    ]
  },
  {
    id: "gitlab", name: "GitLab", icon: <Code2 className="w-5 h-5" />,
    color: "from-orange-500 to-orange-700", desc: "Source code, MRs, and pipeline configs",
    fields: [
      { key: "url", label: "GitLab URL", placeholder: "https://gitlab.com", type: "text" },
      { key: "token", label: "GitLab Token", placeholder: "glpat_your_token", type: "password" },
      { key: "projects", label: "Projects (comma-separated, or ALL)", placeholder: "ALL", type: "text" },
    ]
  },
  {
    id: "database", name: "Databases", icon: <Database className="w-5 h-5" />,
    color: "from-cyan-500 to-teal-600", desc: "Schema discovery, query analysis, data lineage",
    fields: [
      { key: "connectionString", label: "Connection String", placeholder: "postgresql://user:pass@host:5432/db", type: "text" },
      { key: "environment", label: "Environment", placeholder: "dev", type: "text" },
    ]
  },
  {
    id: "onprem", name: "On-Prem Servers", icon: <Server className="w-5 h-5" />,
    color: "from-green-500 to-lime-600", desc: "Server config analysis across dev/sit/ft/dr/prod",
    fields: [
      { key: "host", label: "SSH Host", placeholder: "192.168.1.100", type: "text" },
      { key: "username", label: "SSH Username", placeholder: "root", type: "text" },
      { key: "keyPath", label: "SSH Key Path", placeholder: "/home/user/.ssh/id_rsa", type: "text" },
      { key: "environment", label: "Environment", placeholder: "dev", type: "text" },
    ]
  },
  {
    id: "aws", name: "AWS Cloud", icon: <Cloud className="w-5 h-5" />,
    color: "from-orange-500 to-red-600", desc: "EC2, RDS, Lambda, ECS, S3 resource discovery",
    fields: [
      { key: "accessKeyId", label: "Access Key ID", placeholder: "AKIAIOSFODNN7EXAMPLE", type: "text" },
      { key: "secretAccessKey", label: "Secret Access Key", placeholder: "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY", type: "password" },
      { key: "region", label: "Region", placeholder: "ap-southeast-1", type: "text" },
      { key: "accounts", label: "Account IDs (comma-separated)", placeholder: "123456789012", type: "text" },
    ],
    syncId: "cloud"
  },
  {
    id: "azure", name: "Azure Cloud", icon: <Shield className="w-5 h-5" />,
    color: "from-blue-500 to-blue-600", desc: "VMs, SQL, Functions, AKS, Storage discovery",
    fields: [
      { key: "tenantId", label: "Tenant ID", placeholder: "00000000-0000-0000-0000-000000000000", type: "text" },
      { key: "clientId", label: "Client ID", placeholder: "00000000-0000-0000-0000-000000000000", type: "text" },
      { key: "clientSecret", label: "Client Secret", placeholder: "Your Azure client secret", type: "password" },
      { key: "subscriptions", label: "Subscriptions (comma-separated, or ALL)", placeholder: "ALL", type: "text" },
    ],
    syncId: "cloud"
  },
  {
    id: "gcp", name: "GCP Cloud", icon: <Cloud className="w-5 h-5" />,
    color: "from-green-500 to-blue-600", desc: "Compute Engine, Cloud SQL, Cloud Run, GKE",
    fields: [
      { key: "serviceAccountPath", label: "Service Account JSON Path", placeholder: "/path/to/service-account.json", type: "text" },
      { key: "projectIds", label: "Project IDs (comma-separated, or ALL)", placeholder: "ALL", type: "text" },
      { key: "region", label: "Region", placeholder: "asia-southeast1", type: "text" },
    ],
    syncId: "cloud"
  },
];

const SYNC_API = "/api/v1/ingestion/sync";
const STORAGE_KEY = "enterprisemind_connections";

function loadConnections(): Record<string, Record<string, string>> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch { return {}; }
}

function saveConnections(connections: Record<string, Record<string, string>>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(connections));
}

export default function DataSourceConnector() {
  const [connections, setConnections] = useState<Record<string, Record<string, string>>>({});
  const [editing, setEditing] = useState<string | null>(null);
  const [syncing, setSyncing] = useState<string | null>(null);
  const [syncResult, setSyncResult] = useState<{ source: string; success: boolean; message: string } | null>(null);

  useEffect(() => {
    setConnections(loadConnections());
  }, []);

  const updateConnection = (connectorId: string, field: string, value: string) => {
    const updated = { ...connections };
    if (!updated[connectorId]) updated[connectorId] = {};
    updated[connectorId][field] = value;
    setConnections(updated);
    saveConnections(updated);
  };

  const removeConnection = (connectorId: string) => {
    const updated = { ...connections };
    delete updated[connectorId];
    setConnections(updated);
    saveConnections(updated);
    if (editing === connectorId) setEditing(null);
  };

  const isConfigured = (id: string) => {
    const config = connections[id];
    if (!config) return false;
    const ct = CONNECTOR_TYPES.find(c => c.id === id);
    if (!ct) return false;
    // All fields must be filled before showing "Connected"
    return ct.fields.every(f => config[f.key]?.trim());
  };

  const triggerSync = async (source: string) => {
    setSyncing(source);
    setSyncResult(null);
    try {
      // Map cloud providers to the single 'cloud' endpoint
      const syncTarget = CONNECTOR_TYPES.find(c => c.id === source)?.syncId || source;
      const res = await fetch(`${SYNC_API}/${syncTarget}`, { method: "POST" });
      const data = await res.json();
      setSyncResult({ source, success: res.ok, message: data.message || data.status || "Sync triggered" });
    } catch (e: any) {
      setSyncResult({ source, success: false, message: e.message || "Connection failed" });
    }
    setSyncing(null);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3 mb-2">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg">
          <Database className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-gray-900">Data Sources</h2>
          <p className="text-xs text-gray-500">Connect your enterprise systems to power AI-powered answers</p>
        </div>
      </div>

      {/* Sync notifications */}
      {syncResult && (
        <div className={`flex items-center gap-2 px-4 py-3 rounded-xl text-xs ${
          syncResult.success ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"
        } animate-fadeIn`}>
          {syncResult.success ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
          <span className="font-medium">{syncResult.source}:</span> {syncResult.message}
          <button onClick={() => setSyncResult(null)} className="ml-auto hover:text-gray-700"><X className="w-3 h-3" /></button>
        </div>
      )}

      {/* Connector Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
        {CONNECTOR_TYPES.map((connector) => {
          const configured = isConfigured(connector.id);
          const isEditing = editing === connector.id;
          const config = connections[connector.id] || {};
          return (
            <div
              key={connector.id}
              className={`rounded-xl border transition-all duration-200 overflow-hidden ${
                configured
                  ? "bg-white border-green-200 hover:border-green-300"
                  : "bg-white border-gray-200 hover:bg-gray-50 hover:border-gray-300"
              }`}
            >
              {/* Card Header */}
              <div className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${connector.color} flex items-center justify-center shrink-0 shadow-lg`}>
                      {connector.icon}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-gray-800">{connector.name}</h3>
                        {configured ? (
                          <span className="text-[9px] text-green-700 bg-green-50 px-1.5 py-0.5 rounded-full border border-green-200 flex items-center gap-0.5">
                            <Check className="w-2 h-2" /> Connected
                          </span>
                        ) : (
                          <span className="text-[9px] text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded-full">Not set</span>
                        )}
                      </div>
                      <p className="text-[10px] text-gray-500 mt-0.5">{connector.desc}</p>
                    </div>
                  </div>
                </div>

                {/* Config fields (expandable) */}
                {isEditing && (
                  <div className="space-y-2 mt-3 pt-3 border-t border-gray-200 animate-fadeIn">
                    {connector.fields.map((field) => (
                      <div key={field.key}>
                        <label className="text-[9px] text-gray-500 block mb-0.5">{field.label}</label>
                        <input
                          type={field.type}
                          value={config[field.key] || ""}
                          onChange={(e) => updateConnection(connector.id, field.key, e.target.value)}
                          placeholder={field.placeholder}
                          className="w-full bg-gray-50 rounded-lg px-2.5 py-1.5 text-xs text-gray-900 placeholder-gray-400 border border-gray-300 focus:border-blue-500/30 focus:outline-none transition"
                        />
                      </div>
                    ))}
                    {/* Actions */}
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={() => setEditing(null)}
                        className="flex-1 text-[10px] px-3 py-1.5 rounded-lg bg-gray-100 text-gray-600 hover:text-gray-800 transition"
                      >Done</button>
                      {configured && (
                        <button
                          onClick={() => removeConnection(connector.id)}
                          className="text-[10px] px-2 py-1.5 rounded-lg text-red-600 hover:text-red-700 hover:bg-red-50 transition"
                        >Remove</button>
                      )}
                    </div>
                  </div>
                )}

                {!isEditing && (
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      onClick={() => setEditing(connector.id)}
                      className={`flex items-center gap-1 text-[10px] px-2.5 py-1.5 rounded-lg transition ${
                        configured
                          ? "bg-green-50 text-green-700 hover:bg-green-100"
                          : "bg-blue-50 text-blue-700 hover:bg-blue-100"
                      }`}
                    >
                      <Settings className="w-3 h-3" />
                      {configured ? "Edit Config" : "Configure"}
                    </button>
                    <button
                      onClick={() => triggerSync(connector.id)}
                      disabled={syncing === connector.id || !configured}
                      className="flex items-center gap-1 text-[10px] px-2.5 py-1.5 rounded-lg bg-gray-100 text-gray-600 hover:text-gray-800 hover:bg-gray-200 transition disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      {syncing === connector.id ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <RefreshCw className="w-3 h-3" />
                      )}
                      {syncing === connector.id ? "Syncing..." : "Sync Now"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Info Section */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl border border-blue-200 p-4">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
            <Link className="w-4 h-4 text-blue-700" />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-gray-700 mb-1">How it works</h4>
            <ol className="text-[10px] text-gray-500 space-y-1 list-decimal list-inside">
              <li><span className="text-blue-700">Configure</span> each data source with your connection details</li>
              <li>Click <span className="text-green-300">Sync Now</span> to start ingesting data into the knowledge base</li>
              <li>Ask questions in Chat — responses will include data from your connected sources</li>
              <li>Configs are saved locally — set them as environment variables for production</li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
