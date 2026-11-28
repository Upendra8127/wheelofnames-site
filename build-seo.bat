@echo off
setlocal
cd /d "%~dp0"
if not exist node_modules call npm install
echo Content apply + indexing + sitemap + audit chal raha hai...
call npm run build:seo
echo.
echo Report: reports\seo-audit.md
pause
