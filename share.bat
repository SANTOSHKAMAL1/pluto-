@echo off
title Pluto Build 10 - public link
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is not installed. Get it from https://nodejs.org & pause & exit /b)
if not exist .env if exist "..\duolingo-clone-build09\.env" copy "..\duolingo-clone-build09\.env" .env >nul
if not exist .env if exist "..\duolingo-clone-build08\.env" copy "..\duolingo-clone-build08\.env" .env >nul
if not exist .env if exist "..\duolingo-clone-build07\.env" copy "..\duolingo-clone-build07\.env" .env >nul
if not exist .env if exist "..\duolingo-clone-build06\.env" copy "..\duolingo-clone-build06\.env" .env >nul
if not exist .env if exist "..\duolingo-clone-build05\.env" copy "..\duolingo-clone-build05\.env" .env >nul
if not exist .env if exist "..\duolingo-clone-build04\.env" copy "..\duolingo-clone-build04\.env" .env >nul
if not exist .env (
  echo First run: paste your Groq API key ^(starts with gsk_^) and press Enter.
  set /p GKEY=Groq key: 
)
if not exist .env (
  call echo GROQ_API_KEY=%GKEY%> .env
  echo GROQ_MODEL=openai/gpt-oss-120b>> .env
  echo PORT=8097>> .env
)
if not exist node_modules (
  echo [1/4] Installing packages - first run only...
  call npm install --no-audit --no-fund
)
echo [2/4] Building the app...
call npm run build
echo [3/4] Starting the app on http://localhost:8090 ^(separate window - keep it open^)
set PORT=8090
start "Pluto app server" cmd /k "node server.js"
if not exist cloudflared.exe if exist "..\duolingo-clone-build09\cloudflared.exe" copy "..\duolingo-clone-build09\cloudflared.exe" . >nul
if not exist cloudflared.exe if exist "..\duolingo-clone-build08\cloudflared.exe" copy "..\duolingo-clone-build08\cloudflared.exe" . >nul
if not exist cloudflared.exe if exist "..\duolingo-clone-build07\cloudflared.exe" copy "..\duolingo-clone-build07\cloudflared.exe" . >nul
if not exist cloudflared.exe if exist "..\duolingo-clone-build06\cloudflared.exe" copy "..\duolingo-clone-build06\cloudflared.exe" . >nul
if not exist cloudflared.exe (
  echo [4/4] Downloading Cloudflare tunnel ^(cloudflared.exe, about 65 MB, one time^)...
  curl -L --fail -o cloudflared.exe https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe
)
echo.
echo ============================================================
echo  Your PUBLIC LINK appears below in a box, ending in
echo  .trycloudflare.com  - share it with anyone.
echo  It works while this window and the app window stay open.
echo ============================================================
echo.
cloudflared.exe tunnel --no-autoupdate --url http://localhost:8090
pause
