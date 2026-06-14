param(
    [string]$Port = "8000"
)

$log = "$env:TEMP\backend_$Port.log"
$python = "D:\WorkSpace\Claude_Code\EnterpriseMind\backend\.venv\Scripts\python.exe"
$workdir = "D:\WorkSpace\Claude_Code\EnterpriseMind\backend"
Set-Location $workdir

Write-Host "Starting backend on port $Port..." -ForegroundColor Green
& $python -m uvicorn app.main:app --host 0.0.0.0 --port $Port --reload --log-level info >> $log 2>&1
