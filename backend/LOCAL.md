# Pornire locală / deployment cu Docker

Din `backend`, copiază `.env.example` în `.env` și setează parole puternice, unice, pentru `JWT_SECRET`, `MYSQL_PASSWORD` și `MYSQL_ROOT_PASSWORD`. Pentru simplitate, folosește parole alfanumerice la MySQL. Fișierul `.env` este ignorat de Git și nu trebuie încărcat pe server.

```sh
cp .env.example .env
docker compose up --build -d
```

La prima pornire cu un volum MySQL gol, containerul execută automat scripturile `initdb/01-schema.sql` și `initdb/02-seed.sql`: creează schema, trigger-ele, view-urile, domeniile permise, cei 11 utilizatori și cele 18 săli. Aplicația este disponibilă la http://localhost:8000. Pe server rulează aceleași comenzi după ce copiezi `.env.example` în `.env` și configurezi secretele serverului.

MySQL păstrează datele în volumul Docker `mysql_data`. `docker compose down` păstrează baza; `docker compose down -v` șterge definitiv volumul și toate datele. Scripturile din `initdb` rulează numai la inițializarea unui volum nou/gol. Ele nu suprascriu și nu populează din nou o bază existentă.

## Baza locală MySQL existentă

Pentru a păstra date dintr-un MySQL deja folosit, exportă și importă acea bază separat înainte să pornești backend-ul în Docker. Nu importa dump-ul peste o bază cu date fără backup. Păstrează dumpurile local; pot conține date personale.

## Fără Docker

Setează `DATABASE_URL` către un server MySQL accesibil și pornește din `backend`:

```sh
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Schema activă este cea documentată în `initdb`; migrările Alembic și `schema.sql` provin din backendul PostgreSQL inițial și nu se aplică automat acestei baze MySQL.
