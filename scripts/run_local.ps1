# ==============================================================================
# EnterpriseMind Local Deployment Script (No Docker Required)
# ==============================================================================
# This script runs EnterpriseMind entirely locally using lightweight alternatives:
#   - ChromaDB (file-based vector store) instead of Milvus
#   - SQLite instead of PostgreSQL
#   - Ollama or API-based models instead of Bedrock
#   - In-memory cache instead of Redis
#
# Prerequisites:
#   - Python 3.10+
#   - Node.js 18+
#   - (Optional) Ollama for fully free local models
# ==============================================================================

param(
    [switch]$NoFrontend,
    [switch]$NoOllama,
    [string]$Port = "8000",
    [string]$FrontendPort = "5173"
)

$ErrorActionPreference = "Stop"
$ProgressPreference = "SilentlyContinue"
$ROOT = Split-Path -Parent (Split-Path -Parent $PSCommandPath)

Write-Host @"

  ╔═══════════════════════════════════════════════════════╗
  ║                                                       ║
  ║   ✦  EnterpriseMind Local Launch  ✦                           ║
  ║   Enterprise Knowledge Intelligence                    ║
  ║   Multi-Agent · RAG · MCP · LangGraph · VectorDB     ║
  ║                                                       ║
  ╚═══════════════════════════════════════════════════════╝

"@ -ForegroundColor Cyan

# ==============================================================================
# Step 1: Check prerequisites
# ==============================================================================
Write-Host "`n[1/5] Checking prerequisites..." -ForegroundColor Yellow

# Check Python
$pythonVersion = python --version 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "  ✗ Python not found. Install Python 3.10+ from python.org" -ForegroundColor Red
    exit 1
}
Write-Host "  ✓ $pythonVersion" -ForegroundColor Green

# Check Node.js
$nodeVersion = node --version 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "  ✗ Node.js not found. Install Node.js 18+ from nodejs.org" -ForegroundColor Red
    exit 1
}
Write-Host "  ✓ Node.js $nodeVersion" -ForegroundColor Green

# Check Ollama (optional)
if (-not $NoOllama) {
    $ollamaVersion = ollama --version 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "  ✓ Ollama $ollamaVersion (pull models: ollama pull qwen2.5:7b)" -ForegroundColor Green
    } else {
        Write-Host "  ⚠ Ollama not found. Install from ollama.com for free local models." -ForegroundColor Yellow
        Write-Host "    Without Ollama, you'll need API keys (Groq, DeepSeek, etc.)" -ForegroundColor Yellow
    }
}

# ==============================================================================
# Step 2: Setup Python virtual environment
# ==============================================================================
Write-Host "`n[2/5] Setting up Python environment..." -ForegroundColor Yellow

$VENV_DIR = Join-Path $ROOT "backend\.venv"
if (-not (Test-Path $VENV_DIR)) {
    Write-Host "  Creating virtual environment..." -ForegroundColor Gray
    python -m venv $VENV_DIR
    if ($LASTEXITCODE -ne 0) {
        Write-Host "  ✗ Failed to create virtual environment" -ForegroundColor Red
        exit 1
    }
}

# Activate virtual environment
$activateScript = Join-Path $VENV_DIR "Scripts\Activate.ps1"
. $activateScript

Write-Host "  ✓ Virtual environment ready" -ForegroundColor Green

# ==============================================================================
# Step 3: Install dependencies
# ==============================================================================
Write-Host "`n[3/5] Installing dependencies..." -ForegroundColor Yellow

# Backend dependencies
Write-Host "  Installing Python packages..." -ForegroundColor Gray
pip install -q -r (Join-Path $ROOT "backend\requirements.txt") 2>&1 | Out-Null
pip install -q chromadb 2>&1 | Out-Null  # Lightweight vector DB (replaces Milvus)

if ($LASTEXITCODE -ne 0) {
    Write-Host "  ✗ Failed to install Python packages" -ForegroundColor Red
    exit 1
}
Write-Host "  ✓ Python packages installed" -ForegroundColor Green

# Frontend dependencies
if (-not $NoFrontend) {
    Write-Host "  Installing Node.js packages..." -ForegroundColor Gray
    Set-Location (Join-Path $ROOT "frontend")
    npm install --silent 2>&1 | Out-Null
    if ($LASTEXITCODE -ne 0) {
        Write-Host "  ✗ Failed to install Node.js packages" -ForegroundColor Red
        exit 1
    }
    Write-Host "  ✓ Node.js packages installed" -ForegroundColor Green
}

# ==============================================================================
# Step 4: Configure .env
# ==============================================================================
Write-Host "`n[4/5] Configuring environment..." -ForegroundColor Yellow

$ENV_FILE = Join-Path $ROOT ".env"
if (-not (Test-Path $ENV_FILE)) {
    Copy-Item (Join-Path $ROOT ".env.example") $ENV_FILE
    Write-Host "  ✓ Created .env from .env.example" -ForegroundColor Green
} else {
    Write-Host "  ✓ .env already exists" -ForegroundColor Green
}

# Create local override config
$LOCAL_ENV = @"
# =============================================================================
# EnterpriseMind - Local Mode Configuration (No Docker)
# =============================================================================

# --- Local Mode ---
LOCAL_MODE=true
USE_CHROMADB=true
USE_SQLITE=true

# --- LLM - Free Tier Defaults ---
# Set your Groq API key for free fast inference
# Get one at: https://console.groq.com/keys
GROQ_API_KEY=$env:GROQ_API_KEY

# Set your OpenRouter key for free model access
# OPENROUTER_API_KEY=$env:OPENROUTER_API_KEY

# Or use Ollama for fully local (no API key needed)
# Run: ollama pull qwen2.5:7b  (for free local model)
OLLAMA_BASE_URL=http://localhost:11434

# --- Vector DB (Local) ---
CHROMADB_PATH=$(Join-Path $ROOT "data\chromadb")

# --- SQLite (Local) ---
DATABASE_URL=sqlite+aiosqlite:///$(Join-Path $ROOT "data\enterprisemind.db")

# --- Graph Store (File-based local mode) ---
GRAPH_STORE_PATH=$(Join-Path $ROOT "data\graph_store.json")

# --- Cache (Local) ---
USE_IN_MEMORY_CACHE=true

# --- App Settings ---
APP_NAME=EnterpriseMind
APP_VERSION=2.0.0
DEBUG=true
LOG_LEVEL=INFO
SECRET_KEY=local-dev-key-not-for-production

"@

$LOCAL_ENV_FILE = Join-Path $ROOT ".env.local"
Set-Content -Path $LOCAL_ENV_FILE -Value $LOCAL_ENV -Encoding UTF8
Write-Host "  ✓ Created .env.local with local mode settings" -ForegroundColor Green

# ==============================================================================
# Step 5: Launch services
# ==============================================================================
Write-Host "`n[5/5] Launching EnterpriseMind..." -ForegroundColor Yellow

# Create data directory
$DATA_DIR = Join-Path $ROOT "data"
if (-not (Test-Path $DATA_DIR)) {
    New-Item -ItemType Directory -Path $DATA_DIR -Force | Out-Null
}

# Copy .env.local to .env for local mode
Copy-Item $LOCAL_ENV_FILE $ENV_FILE -Force

Write-Host @"

  ╔═══════════════════════════════════════════════════════╗
  ║                                                       ║
  ║   ✦  Starting Services  ✦                             ║
  ║                                                       ║
  ╚═══════════════════════════════════════════════════════╝

  Backend  → http://localhost:$Port
  Frontend → http://localhost:$FrontendPort
  API Docs → http://localhost:$Port/docs

  Press Ctrl+C to stop all services.

"@ -ForegroundColor Cyan

# Start backend
$BACKEND_DIR = Join-Path $ROOT "backend"
$BACKEND_LOG = Join-Path $ROOT "data\backend.log"

Write-Host "  Starting backend (FastAPI + LangGraph + MCP)..." -ForegroundColor Gray

$backendJob = Start-Job -ScriptBlock {
    param($dir, $port, $venv)
    . (Join-Path $venv "Scripts\Activate.ps1")
    Set-Location $dir
    python -m uvicorn app.main:app --host 0.0.0.0 --port $port --reload --log-level info
} -ArgumentList $BACKEND_DIR, $Port, $VENV_DIR

# Start frontend
if (-not $NoFrontend) {
    $FRONTEND_DIR = Join-Path $ROOT "frontend"
    $FRONTEND_LOG = Join-Path $ROOT "data\frontend.log"

    Write-Host "  Starting frontend (React + Vite)..." -ForegroundColor Gray

    $frontendJob = Start-Job -ScriptBlock {
        param($dir, $port)
        Set-Location $dir
        npx vite --host 0.0.0.0 --port $port
    } -ArgumentList $FRONTEND_DIR, $FrontendPort
}

Write-Host "`n  ✦  EnterpriseMind is running!  ✦" -ForegroundColor Green
Write-Host "  Open http://localhost:$FrontendPort in your browser" -ForegroundColor Green
Write-Host "  API available at http://localhost:$Port" -ForegroundColor Green

# Wait for Ctrl+C
try {
    while ($true) {
        Start-Sleep -Seconds 1
        # Check if jobs are still running
        $backendRunning = (Get-Job -Id $backendJob.Id).State -eq "Running"
        if (-not $backendRunning) {
            Write-Host "  ✗ Backend stopped unexpectedly. Check data\backend.log" -ForegroundColor Red
            Receive-Job -Id $backendJob.Id
            break
        }
        if (-not $NoFrontend) {
            $frontendRunning = (Get-Job -Id $frontendJob.Id).State -eq "Running"
            if (-not $frontendRunning) {
                Write-Host "  ✗ Frontend stopped unexpectedly." -ForegroundColor Red
                Receive-Job -Id $frontendJob.Id
                break
            }
        }
    }
} finally {
    Write-Host "`n  Stopping services..." -ForegroundColor Yellow
    Stop-Job -Id $backendJob.Id -ErrorAction SilentlyContinue
    if (-not $NoFrontend) {
        Stop-Job -Id $frontendJob.Id -ErrorAction SilentlyContinue
    }
    Get-Job | Remove-Job -Force -ErrorAction SilentlyContinue
    Write-Host "  ✓ All services stopped" -ForegroundColor Green
}
