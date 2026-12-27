@echo off
REM Cloudflare kurulumu: KV + Worker yayini + Gemini anahtari (anahtari SEN yapistirirsin)
cd /d "%~dp0"
if not exist node_modules call npm install
node scripts\cloudflare-kur.js
pause
