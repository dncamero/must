@echo off
setlocal
cd /d "%~dp0"
set CTAS_WEB_HOST=0.0.0.0
set CTAS_WEB_PORT=8088
node server.js
pause
