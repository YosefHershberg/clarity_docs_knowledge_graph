@echo off
cd /d "%~dp0"
if not exist node_modules call npm ci || goto :fail
if not exist .next\BUILD_ID call npm run build || goto :fail
start "" /min cmd /c "timeout /t 4 >nul & start http://localhost:3141"
call npm start
:fail
pause
