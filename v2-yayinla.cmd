@echo off
REM V2'yi GitHub'a gonderir (yalnizca v2-premium dali ve varsa v2.* etiketleri; main DEGISMEZ). Gonderince GitHub Actions V2 sitesini otomatik derleyip yayinlar.
cd /d "%~dp0"
git branch --show-current
git push -u origin v2-premium
git push origin --tags
echo.
echo Bitti. Bana "push tamam" yaz.
pause
