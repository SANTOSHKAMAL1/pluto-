@echo off
title Pluto - restart app
cd /d "%~dp0"
echo Rebuilding the app...
call npm run build
echo Starting the app server (the public link stays the same)...
set PORT=8090
start "Pluto app server" cmd /k "node server.js"
timeout /t 3 >nul
exit
