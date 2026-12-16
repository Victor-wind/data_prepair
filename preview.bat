@echo off
rem Preview the site locally. The page reads questions.xlsx, which browsers
rem only allow over http://, so this starts a small local web server.
cd /d "%~dp0"
start "" http://localhost:8000
echo Serving this folder at http://localhost:8000  (close this window to stop)
python -m http.server 8000
