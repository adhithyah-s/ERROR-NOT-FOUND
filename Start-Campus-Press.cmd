@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Install Node.js 24, then open this file again. & pause & exit /b 1)
node build.mjs || (pause & exit /b 1)
start "" "http://127.0.0.1:4173/"
node server.mjs
pause
