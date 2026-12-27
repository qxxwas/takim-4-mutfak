@echo off
REM V2'yi GitHub'a gonderir (yalnizca v2-premium dali; main DEGISMEZ). Gonderince GitHub Actions V2 sitesini otomatik derleyip yayinlar.
cd /d "%~dp0"
git branch --show-current
git push -u origin v2-premium
echo.
echo Bitti. Bana "push tamam" yaz.
pause
