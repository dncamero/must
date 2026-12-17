@echo off
setlocal
cd /d "%~dp0"
set CTAS_WEB_HOST=192.168.60.114
set CTAS_WEB_PORT=3000
node server.js
pause
