# ==============================================================================
# EnterpriseMind - One-Click Start (No Docker Required)
# ==============================================================================
# Run this script to start everything locally.
# Simply:   .\scripts\start.ps1
# Or double-click from Explorer (after setting ExecutionPolicy)
# ==============================================================================

param(
    [switch]$Help,
    [switch]$NoFrontend,
    [string]$Port = "8000",
    [string]$FrontendPort = "5173"
)

$ROOT = Split-Path -Parent (Split-Path -Parent $PSCommandPath)

if ($Help) {
    Write-Host @"
EnterpriseMind - Local Quick Start

USAGE:
  .\scripts\start.ps1 [options]

OPTIONS:
  -NoFrontend    Start only the backend (no frontend)
  -Port 8000     Backend port (default: 8000)
  -FrontendPort 5173  Frontend port (default: 5173)

EXAMPLES:
  .\scripts\start.ps1                    # Full stack
  .\scripts\start.ps1 -NoFrontend        # Backend only
  .\scripts\start.ps1 -Port 8080         # Custom port

REQUIREMENTS:
  - Python 3.10+ (with pip)
  - Node.js 18+ (with npm)
  - (Optional) Ollama for free local models

WHAT YOU GET:
  - Multi-Agent AI system with LangGraph
  - RAG pipeline with hybrid search
  - MCP (Model Context Protocol) for tool sharing
  - Switchable models (Free + Premium from UI)
  - Apple-quality UI with glass effects
"@
    return
}

# ASCII Art Header
Write-Host @"

  ╔══════════════════════════════════════════════╗
  ║                                              ║
  ║     ✦ EnterpriseMind - Knowledge Intelligence ✦      ║
  ║     Multi-Agent  ·  RAG  ·  MCP  ·  LangGraph ║
  ║     VectorDB   ·  Model Switcher             ║
  ║                                              ║
  ╚══════════════════════════════════════════════╝

"@ -ForegroundColor Cyan

# === Check Prerequisites ===
Write-Host "Checking prerequisites..." -ForegroundColor Yellow

$hasErrors = $false

try {
    $pv = python --version 2>&1
    Write-Host "  ✓ Python: $pv" -ForegroundColor Green
} catch {
    Write-Host "  ✗ Python not found. Install Python 3.10+ from python.org" -ForegroundColor Red
    $hasErrors = $true
}

try {
    $nv = node --version 2>&1
    Write-Host "  ✓ Node.js: $nv" -ForegroundColor Green
} catch {
    Write-Host "  ✗ Node.js not found. Install Node.js 18+ from nodejs.org" -ForegroundColor Red
    $hasErrors = $true
}

try {
    $ov = ollama --version 2>&1
    Write-Host "  ✓ Ollama: $ov (free local models)" -ForegroundColor Green
} catch {
    Write-Host "  ⚠ Ollama not found. Install from ollama.com or use API keys" -ForegroundColor Yellow
}

if ($hasErrors) {
    Write-Host "`nFix errors above and re-run." -ForegroundColor Red
    exit 1
}

# === Setup ===
Write-Host "`nSetting up environment..." -ForegroundColor Yellow

# Create data dir
$DATA_DIR = Join-Path $ROOT "data"
if (-not (Test-Path $DATA_DIR)) { New-Item -ItemType Directory -Path $DATA_DIR -Force | Out-Null }

# Python venv
$VENV_DIR = Join-Path $ROOT "backend\.venv"
if (-not (Test-Path $VENV_DIR)) {
    Write-Host "  Creating Python virtual environment..." -ForegroundColor Gray
    python -m venv $VENV_DIR
}
. (Join-Path $VENV_DIR "Scripts\Activate.ps1")

# Install Python deps
Write-Host "  Installing Python packages..." -ForegroundColor Gray
pip install -q -r (Join-Path $ROOT "backend\requirements.txt") 2>&1 | Out-Null
pip install -q chromadb aiosqlite 2>&1 | Out-Null
Write-Host "  ✓ Python deps installed" -ForegroundColor Green

# Install frontend deps
if (-not $NoFrontend) {
    Write-Host "  Installing Node.js packages..." -ForegroundColor Gray
    Set-Location (Join-Path $ROOT "frontend")
    npm install --silent 2>&1 | Out-Null
    Write-Host "  ✓ Node.js deps installed" -ForegroundColor Green
}

# === Set Local Mode ===
$env:LOCAL_MODE = "true"
$env:USE_CHROMADB = "true"
$env:USE_SQLITE = "true"
$env:CHROMADB_PATH = Join-Path $ROOT "data\chromadb"
$env:GRAPH_STORE_PATH = Join-Path $ROOT "data\graph_store.json"
$env:DATABASE_URL = "sqlite+aiosqlite:///" + (Join-Path $ROOT "data\enterprisemind.db").Replace("\", "/")
$env:DEBUG = "true"
$env:LOG_LEVEL = "INFO"
$env:APP_NAME = "EnterpriseMind"
$env:APP_VERSION = "2.0.0"

# === Launch ===
Write-Host @"

  ┌─────────────────────────────────────────────┐
  │                                             │
  │   ✦ Launching EnterpriseMind Services ✦              │
  │                                             │
  │   Backend  → http://localhost:$Port          │
  │   API Docs → http://localhost:$Port/docs     │
  │   Frontend → http://localhost:$FrontendPort  │
  │                                             │
  │   Press Ctrl+C to stop all services          │
  │                                             │
  └─────────────────────────────────────────────┘

"@ -ForegroundColor Cyan

# Start backend
$BACKEND_DIR = Join-Path $ROOT "backend"
$backendJob = Start-Job -ScriptBlock {
    param($dir, $port, $venv)
    . (Join-Path $venv "Scripts\Activate.ps1")
    Set-Location $dir
    python -m uvicorn app.main:app --host 0.0.0.0 --port $port --reload --log-level info
} -ArgumentList $BACKEND_DIR, $Port, $VENV_DIR

# Start frontend
if (-not $NoFrontend) {
    $frontendJob = Start-Job -ScriptBlock {
        param($dir, $port)
        Set-Location $dir
        npx vite --host 0.0.0.0 --port $port
    } -ArgumentList (Join-Path $ROOT "frontend"), $FrontendPort
}

Write-Host "  ✦ EnterpriseMind is running! Open http://localhost:$FrontendPort" -ForegroundColor Green
Write-Host "  ✦ API: http://localhost:$Port  |  Docs: http://localhost:$Port/docs" -ForegroundColor Green
Write-Host "  ✦ Switch models from the UI header dropdown" -ForegroundColor Green
Write-Host "`n  Waiting for shutdown signal (Ctrl+C)..." -ForegroundColor Gray

# Wait loop
try {
    while ($true) {
        Start-Sleep -Seconds 2
        $bState = (Get-Job -Id $backendJob.Id -ErrorAction SilentlyContinue).State
        if ($bState -eq "Failed") {
            Write-Host "`n  ✗ Backend crashed:" -ForegroundColor Red
            Receive-Job -Id $backendJob.Id
            break
        }
    }
} finally {
    Write-Host "`n  Stopping services..." -ForegroundColor Yellow
    Get-Job | Stop-Job -ErrorAction SilentlyContinue
    Get-Job | Remove-Job -Force -ErrorAction SilentlyContinue
    Write-Host "  ✓ EnterpriseMind stopped" -ForegroundColor Green
}
