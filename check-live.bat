@echo off
setlocal
cd /d "%~dp0"
echo Live site (wheelofnames-usa.com) check ho rahi hai...
call npm run check:live
pause
