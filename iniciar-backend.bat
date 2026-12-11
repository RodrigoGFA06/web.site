@echo off
REM Inicia o backend Django em http://127.0.0.1:8000 (necessario para o front funcionar)
cd /d "%~dp0backend"
if not exist venv\Scripts\activate.bat (
  echo Criando ambiente virtual...
  python -m venv venv
)
call venv\Scripts\activate.bat
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 127.0.0.1:8000
pause
