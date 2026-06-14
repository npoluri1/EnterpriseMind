@echo off
REM ==============================================================================
REM EnterpriseMind Local Deployment (No Docker) - Quick Start for Windows
REM ==============================================================================
REM Usage: scripts\run_local.bat
REM ==============================================================================

echo.
echo   ===========================================
echo     EnterpriseMind - Local Launch (No Docker)
echo     Multi-Agent ^| RAG ^| MCP ^| LangGraph ^| VectorDB
echo   ===========================================
echo.

REM Check Python
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Python not found. Install Python 3.10+ from python.org
    pause
    exit /b 1
)
echo [OK] Python found

REM Check Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js not found. Install Node.js 18+ from nodejs.org
    pause
    exit /b 1
)
echo [OK] Node.js found

REM Get script directory
set "ROOT=%~dp0.."

REM Create data directory
if not exist "%ROOT%\data" mkdir "%ROOT%\data"

REM Setup Python venv
if not exist "%ROOT%\backend\.venv" (
    echo Creating Python virtual environment...
    python -m venv "%ROOT%\backend\.venv"
)

REM Activate venv and install deps
call "%ROOT%\backend\.venv\Scripts\activate.bat"
echo Installing Python dependencies...
pip install -q -r "%ROOT%\backend\requirements.txt" 2>nul
pip install -q chromadb aiosqlite 2>nul

REM Install frontend deps
cd /d "%ROOT%\frontend"
if not exist "node_modules" (
    echo Installing Node.js dependencies...
    call npm install --silent
)

REM Set local mode
set LOCAL_MODE=true
set USE_CHROMADB=true
set USE_SQLITE=true
set CHROMADB_PATH=%ROOT%\data\chromadb
set GRAPH_STORE_PATH=%ROOT%\data\graph_store.json
set DATABASE_URL=sqlite+aiosqlite:///%ROOT%\data\enterprisemind.db
set DEBUG=true
set LOG_LEVEL=INFO

echo.
echo   ===========================================
echo     Starting Services
echo   ===========================================
echo.
echo   Backend  -^> http://localhost:8000
echo   Frontend -^> http://localhost:5173
echo   API Docs -^> http://localhost:8000/docs
echo.
echo   Press Ctrl+C to stop
echo   ===========================================
echo.

REM Start backend in a new window
start "EnterpriseMind-Backend" cmd /c "cd /d "%ROOT%\backend" && "%ROOT%\backend\.venv\Scripts\python" -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"

REM Wait a moment for backend to start
timeout /t 3 /nobreak >nul

REM Start frontend in a new window
start "EnterpriseMind-Frontend" cmd /c "cd /d "%ROOT%\frontend" && npx vite --host 0.0.0.0 --port 5173"

echo.
echo   Both services started in separate windows.
echo   Open http://localhost:5173 in your browser.
echo.
echo   To stop: Close the terminal windows.
echo.

pause
