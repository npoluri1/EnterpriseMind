@echo off
REM ===========================================================================
REM EnterpriseMind - Local Development Launcher
REM ===========================================================================
echo.
echo   ___  ___  _   _  ___  ___   ___
echo  ^| _ \/ _ \| | | |/ _ \| _ \ / _ \
echo  ^|  _/ (_) ^| ^|_^| ^| (_) ^|   / \__ \
echo  ^|_^|  \__\_\\___/ \__\_/^|_^|_\ \___/
echo  ^|_^| ^|_^| ^|_^|  ^|_^|  ^|_^|
echo   Enterprise Knowledge Intelligence
echo.

setlocal enabledelayedexpansion

:: Set project root
set "PROJECT_ROOT=%~dp0"

:: Check Python
python --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Python not found. Please install Python 3.11+
    pause
    exit /b 1
)

:: Create venv if needed
if not exist "%PROJECT_ROOT%backend\.venv" (
    echo [INFO] Creating Python virtual environment...
    cd /d "%PROJECT_ROOT%backend"
    python -m venv .venv
    if !ERRORLEVEL! NEQ 0 (
        echo [ERROR] Failed to create venv. Try: python -m venv .venv
        pause
        exit /b 1
    )
)

:: Install deps if needed
if not exist "%PROJECT_ROOT%backend\.venv\Lib\site-packages\fastapi" (
    echo [INFO] Installing backend dependencies...
    cd /d "%PROJECT_ROOT%backend"
    .venv\Scripts\python.exe -m pip install -r requirements.txt
    if !ERRORLEVEL! NEQ 0 (
        echo [WARN] Some deps may have failed. Continuing anyway...
    )
)

:: Set local mode
set "LOCAL_MODE=true"

:: Start backend
echo [INFO] Starting backend on http://localhost:8000
echo.
start "EnterpriseMind-Backend" cmd /c "cd /d "%PROJECT_ROOT%backend" && .venv\Scripts\python.exe -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"
if !ERRORLEVEL! NEQ 0 (
    echo [ERROR] Failed to start backend
    pause
    exit /b 1
)

:: Wait for backend
echo [INFO] Waiting for backend to start...
timeout /t 20 /nobreak >nul

:: Verify backend
python -c "import urllib.request; r=urllib.request.urlopen('http://localhost:8000/api/v1/health'); print(f'[OK] Backend: {r.read().decode()}')" 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [WARN] Backend health check failed. Check the backend console for errors.
)

:: Start frontend
cd /d "%PROJECT_ROOT%frontend"
echo [INFO] Starting frontend on http://localhost:5173
start "EnterpriseMind-Frontend" cmd /c "cd /d "%PROJECT_ROOT%frontend" && npx vite --host 0.0.0.0 --port 5173"

:: Open browser
echo.
echo ===========================================================================
echo  Frontend : http://localhost:5173
echo  Backend  : http://localhost:8000
echo  API Docs : http://localhost:8000/docs
echo  Admin    : http://localhost:5173/admin
echo ===========================================================================
echo.
echo  Free Models: Llama 3.1 8B, Mistral 7B, Qwen 2.5 7B, DeepSeek Chat
echo  Premium Models: GPT-4o, Claude 4, Gemini 2.5 Pro, Mistral Large 2
echo.
echo  Press any key to stop all servers.
echo.

start http://localhost:5173

pause

:: Cleanup
taskkill /f /fi "WINDOWTITLE eq EnterpriseMind-Backend" >nul 2>&1
taskkill /f /fi "WINDOWTITLE eq EnterpriseMind-Frontend" >nul 2>&1

echo [INFO] Servers stopped.
