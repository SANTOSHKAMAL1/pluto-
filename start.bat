@echo off
title Duolingo Clone - Build 10
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is not installed. Get it from https://nodejs.org & pause & exit /b)
if not exist .env if exist "..\duolingo-clone-build09\.env" copy "..\duolingo-clone-build09\.env" .env >nul
if not exist .env if exist "..\duolingo-clone-build08\.env" copy "..\duolingo-clone-build08\.env" .env >nul
if not exist .env if exist "..\duolingo-clone-build07\.env" copy "..\duolingo-clone-build07\.env" .env >nul
if not exist .env if exist "..\duolingo-clone-build06\.env" copy "..\duolingo-clone-build06\.env" .env >nul
if not exist .env if exist "..\duolingo-clone-build05\.env" (
  copy "..\duolingo-clone-build05\.env" .env >nul
  echo Reused your Groq key from build 05.
)
if not exist .env if exist "..\duolingo-clone-build04\.env" (
  copy "..\duolingo-clone-build04\.env" .env >nul
  echo Reused your Groq key from build 04.
)
if not exist .env (
  echo First run: paste your Groq API key ^(starts with gsk_^) and press Enter.
  set /p GKEY=Groq key: 
)
if not exist .env (
  call echo GROQ_API_KEY=%GKEY%> .env
  echo GROQ_MODEL=openai/gpt-oss-120b>> .env
  echo PORT=8097>> .env
  echo Saved to .env
)
if not exist node_modules (
  echo Installing packages - first run only, about 20 seconds...
  call npm install --no-audit --no-fund
)
echo.
echo Starting... your browser opens at http://localhost:8097 in a few seconds.
echo Close this window to stop the app.
start "" cmd /c "timeout /t 4 >nul & start http://localhost:8097"
call npm run dev
pause
