# Aplicație rezervări laboratoare

Frontendul și API-ul rulează împreună la http://localhost:8000. Baza activă este MySQL `rezervare_laboratoare`, de pe acest Mac, la portul 3306.

## Pornire

Din folderul `aplicatie v1` rulează:

```sh
python3 start.py
```

Se folosește mediul Python local din `backend/.venv`, dacă există, sau mediul existent din folderul vecin `backend/.venv`. MySQL trebuie să fie pornit.

## Instalare pe alt calculator

```sh
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Pe Windows activează mediul cu `.venv\Scripts\activate`. Completează `DATABASE_URL` și `JWT_SECRET` în `.env`. Importă separat baza MySQL a proiectului, inclusiv datele și `domenii_permise`. Din folderul `backend` pornește `python -m uvicorn app.main:app --host 127.0.0.1 --port 8000`.

## Date și funcții

- Conturile se citesc din `utilizatori`, iar parolele se verifică prin bcrypt. Domeniul și rolul trebuie să corespundă unei intrări din `domenii_permise`.
- Sălile se citesc din `sali`, rezervările din `rezervari`, iar mentenanța din `mentenanta`. Identificatorul unei săli este numele său.
- MySQL DATETIME se interpretează în fusul `Europe/Bucharest`.
- Schema nu stochează etaj, echipamente, program de lucru, participanți sau aprobări de coordonator. Disponibilitatea scade rezervările confirmate și mentenanța din ziua selectată.
- API-ul creează rezervări direct cu statusul `confirmata`. Anularea proprietarului schimbă statusul în `anulata`. Rutele disponibile se văd la http://localhost:8000/docs.
- Schema etajelor și tabelul ilustrativ din frontend păstrează exemplele originale.

Baza MySQL existentă se administrează separat. Migrările Alembic și fișierul `backend/schema.sql` provin din backendul PostgreSQL inițial și nu se aplică bazei MySQL. Exportă baza ta MySQL pentru a o transfera pe alt calculator.

Pentru Docker setează `DOCKER_DATABASE_URL` către baza MySQL existentă, accesibilă din container, apoi folosește configurația din `backend/docker-compose.yml`.

Parolele și configurațiile locale sunt excluse din Git.
