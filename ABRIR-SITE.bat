@echo off
title Site Atitude Meier
cd /d "%~dp0"
where npm >nul 2>nul
if errorlevel 1 (
  echo O Node.js nao esta instalado. Instale pela pagina que vai abrir e tente de novo.
  start https://nodejs.org
  pause
  exit /b 1
)
if not exist "node_modules\next" (
  echo Preparando pela primeira vez. Pode levar alguns minutos...
  call npm install
  if errorlevel 1 (
    echo A instalacao falhou. Tire um print desta tela.
    pause
    exit /b 1
  )
)
echo O site vai abrir no navegador. Deixe esta janela aberta enquanto usa.
start "" /min cmd /c "timeout /t 8 /nobreak >nul & start http://localhost:3000"
call npm run dev
pause
