@echo off
:retry
ren "D:\WorkSpace\Claude_Code\KnowIQ" "EnterpriseMind"
if errorlevel 1 (
    echo Folder locked - waiting 10s...
    timeout /t 10 /nobreak >nul
    goto retry
)
echo Renamed successfully!
del "%~f0"
