@echo off
REM Inicia o front (Vite) em http://localhost:5173. Suba o backend ANTES.
cd /d "%~dp0frontend\primeria-aula"
if not exist node_modules (
  call npm install
)
call npm run dev
pause
