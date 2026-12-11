# Como rodar (dev)

O front (Vite, porta 5173) encaminha tudo que começa com `/api` e `/media` para o Django em
`http://127.0.0.1:8000`. **Se o Django não estiver rodando, o front recebe 502 (Bad Gateway).**

1. Backend: dê dois cliques em `iniciar-backend.bat`
   (ou: `cd backend`, `venv\Scripts\activate`, `pip install -r requirements.txt`, `python manage.py migrate`, `python manage.py runserver 127.0.0.1:8000`)
2. Frontend: `iniciar-frontend.bat`
   (ou: `cd frontend\primeria-aula`, `npm install`, `npm run dev`)
3. Abra **http://localhost:5173** (não use o `dist/` nem a porta 8000 para o app React).

Acessando por outro endereço (ex.: IP da rede)? Antes de subir o Django:
`set EXTRA_TRUSTED_ORIGINS=http://192.168.0.10:5173`
