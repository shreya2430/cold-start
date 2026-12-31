@echo off
rem Double-click to open Cold start on Windows (needs Node.js)
cd /d "%~dp0"
start http://localhost:8080
node tools\serve.js
pause
