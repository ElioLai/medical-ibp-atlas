@echo off
setlocal
cd /d "%~dp0" || exit /b 1
set "PY=python"
if exist ".venv\Scripts\python.exe" set "PY=.venv\Scripts\python.exe"
"%PY%" -B -X utf8 tools\verify_portable.py %*
set "rc=%errorlevel%"
if not defined IBP_NO_PAUSE pause
exit /b %rc%
