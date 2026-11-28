@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo Node.js nahi mila. https://nodejs.org se LTS version install karo,
  echo phir ye file dobara chalao.
  pause
  exit /b 1
)
echo npm install chal raha hai, 1-2 minute lagenge...
call npm install
echo.
echo Setup poora. Ab run-local.bat chalao.
pause
