# Pornire locală

Baza folosită este MySQL `rezervare_laboratoare`, la `127.0.0.1:3306`.
Din folderul `aplicatie v1`, rulează `python3 start.py`, apoi deschide http://localhost:8000.
Configurația conexiunii este în `backend/.env`. Aplicația folosește conturile din `utilizatori`, cu hash-urile bcrypt din `parola_hash`, și verifică domeniul și rolul în `domenii_permise`.
Parolele inițiale din vechiul fișier CSV aparțin bazei PostgreSQL de dezvoltare și nu sunt parolele conturilor MySQL.
