@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
 echo Install Node.js 20 or newer and reopen this file.
 pause
 exit /b 1
)
echo Teacher: http://localhost:3000/teacher
echo First password: ..\.mitochess-data\teacher-first.txt
where py >nul 2>nul
if errorlevel 1 (python serve.py) else (py -3 serve.py)
pause
