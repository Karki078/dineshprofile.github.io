@echo off
cd /d "%~dp0"
title Local website - keep this window open
where node >nul 2>nul
if %errorlevel%==0 goto usenode
py -3 --version >nul 2>nul
if %errorlevel%==0 goto usepy
echo Could not find Node.js or Python on this computer.
echo Install Node.js from https://nodejs.org (LTS) and run this file again.
pause
exit /b
:usenode
start "" cmd /c "ping -n 3 127.0.0.1 >nul & start http://localhost:8000/admin.html"
node serve-local.js
pause
exit /b
:usepy
start "" cmd /c "ping -n 3 127.0.0.1 >nul & start http://localhost:8000/admin.html"
py -3 -m http.server 8000
pause
