@echo off
REM Mutfakta Ne Var? - yerel gelistirme: Cloudflare Worker (yapay zeka + fiyat) ve arayuz birlikte
REM   Worker: http://localhost:8787    Arayuz: http://localhost:8081
REM Gemini icin worker\.dev.vars dosyasina  GEMINI_API_KEY=...  yazin (git disidir).
cd /d "%~dp0"
if not exist "worker\.dev.vars" echo [UYARI] worker\.dev.vars yok: yapay zeka calismaz, uygulama yerel oneri sistemini kullanir.
start "Worker" cmd /k "npm run worker:dev"
set EXPO_PUBLIC_API_URL=http://localhost:8787
call npx expo start --web --port 8081
pause
