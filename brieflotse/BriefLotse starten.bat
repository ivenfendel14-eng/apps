@echo off
title BriefLotse
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js fehlt. Bitte zuerst von https://nodejs.org installieren.
  pause
  exit /b 1
)
node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>20||(a===20&&b>=9)?0:1)"
if errorlevel 1 (
  echo Dein Node.js ist zu alt. Bitte die neue Version von https://nodejs.org installieren.
  pause
  exit /b 1
)

if exist "node_modules\.fertig" goto bauen
echo Erster Start: Ich lade die Bausteine. Das dauert ein paar Minuten.
call npm ci
if errorlevel 1 goto fehler
echo ok> "node_modules\.fertig"

:bauen
if exist ".next\BUILD_ID" goto starten
echo Ich baue die App zusammen...
call npm run build
if errorlevel 1 goto fehler

:starten
echo.
echo BriefLotse laeuft gleich auf http://localhost:3210
echo Lass dieses Fenster offen. Zum Beenden einfach schliessen.
echo.
start "" /b cmd /c "ping -n 5 127.0.0.1 >nul & start http://localhost:3210"
call npx next start -H localhost -p 3210
pause
exit /b 0

:fehler
echo.
echo Das hat nicht geklappt. Mach ein Foto von diesem Fenster und schick es Claude.
pause
exit /b 1
