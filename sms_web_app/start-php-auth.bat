@echo off
set PHP_EXE=C:\xampp\php\php.exe
if not exist "%PHP_EXE%" (
  echo PHP not found at %PHP_EXE%
  echo Install XAMPP or update this file to the correct php.exe path.
  pause
  exit /b 1
)
cd /d "%~dp0php_auth"
"%PHP_EXE%" -S 127.0.0.1:8088
