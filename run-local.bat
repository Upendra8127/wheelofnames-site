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
if not exist node_modules (
  echo Pehli baar setup: npm install chal raha hai...
  call npm install
)
start "" cmd /c "timeout /t 2 >nul & start http://localhost:3000"
node scripts\dev-server.js
pause
