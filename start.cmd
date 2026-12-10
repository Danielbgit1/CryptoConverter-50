@echo off
cd /d "%~dp0"

if not exist ".venv\Scripts\python.exe" (
    echo The Python environment is missing. Run these commands in the project folder.
    echo   py -m venv .venv
    echo   .venv\Scripts\python.exe -m pip install -r requirements.txt
    pause
    exit /b 1
)

where npm.cmd >nul 2>&1
if errorlevel 1 (
    echo npm was not found. Install Node.js and try again.
    pause
    exit /b 1
)

if not exist "frontend\node_modules\vite\bin\vite.js" (
    echo The frontend packages are missing. Run this command in the project folder.
    echo   npm.cmd --prefix frontend ci
    pause
    exit /b 1
)

start "CryptoConverter API" "%ComSpec%" /d /k ".venv\Scripts\python.exe -B -m uvicorn app:app --app-dir backend --host 127.0.0.1 --port 8000"
start "CryptoConverter Frontend" /d "%CD%\frontend" "%ComSpec%" /d /k "npm.cmd run dev -- --host 127.0.0.1 --open"
