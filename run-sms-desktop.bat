@echo off
setlocal
cd /d "%~dp0"

if not exist "node_modules\.bin\electron.cmd" (
  echo Electron is not installed in node_modules.
  echo Run npm install after installing Node.js, or restore node_modules.
  pause
  exit /b 1
)

call "node_modules\.bin\electron.cmd" .
