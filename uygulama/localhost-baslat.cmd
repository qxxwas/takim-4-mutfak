@echo off
REM Mutfakta Ne Var? - yerel gelistirme sunucusu
REM Uygulama + yapay zeka (Gemini) + fiyat sunucu islevleri birlikte calisir: http://localhost:8888
REM (Yalnizca "npm run web" ile 8081 adresinde acarsan /api/sor calismaz, yapay zeka yerel oneriye duser.)
REM Gemini icin bu klasorde .env dosyasi ve icinde GEMINI_API_KEY=... olmali (bkz. .env.example).
cd /d "%~dp0"
if not exist ".env" echo [UYARI] .env dosyasi yok: yapay zeka calismaz, uygulama yerel oneri sistemini kullanir.
where netlify >nul 2>nul
if %errorlevel%==0 (
  call netlify dev
) else (
  echo Netlify CLI bulunamadi, npx ile calistiriliyor. Kalici kurulum: npm install -g netlify-cli
  call npx --yes netlify-cli dev
)
pause
