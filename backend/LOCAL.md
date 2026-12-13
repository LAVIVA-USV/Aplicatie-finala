# Pornire locală

## Docker cu MySQL inclus

Din `backend`, copiază `.env.example` în `.env` și setează parole puternice pentru `JWT_SECRET`, `MYSQL_PASSWORD` și `MYSQL_ROOT_PASSWORD`. Nu comite `.env`.

```sh
docker compose up --build -d
```

Compose pornește MySQL 8.4 cu date persistente în volumul `mysql_data`; API-ul pornește după ce MySQL trece verificarea de sănătate. Aplicația este disponibilă la http://localhost:8000. Oprire: `docker compose down`. Datele rămân în volum. Pentru ștergerea ireversibilă a bazei se folosește `docker compose down -v`.

## Transferul bazei MySQL existente

Containerul pornește cu o bază goală; Compose nu importă automat baza MySQL de pe Mac. Pentru a păstra datele, exportă baza existentă înainte de prima pornire și import-o în container după ce serviciul `db` devine sănătos:

```sh
mysqldump --single-transaction --routines --triggers -u UTILIZATOR -p rezervare_laboratoare > /tmp/rezervare_laboratoare.sql
docker compose up -d db
docker compose exec -T db sh -c 'exec mysql -uroot -p"$MYSQL_ROOT_PASSWORD" "$MYSQL_DATABASE"' < /tmp/rezervare_laboratoare.sql
docker compose up --build -d backend
```

Înlocuiește `UTILIZATOR` cu utilizatorul MySQL existent. Dumpul poate conține date personale: păstrează-l local și șterge-l în siguranță după import. Nu-l adăuga în Git.

## Rulare fără Docker

Setează `DATABASE_URL` din `.env` către un server MySQL accesibil și pornește API-ul din folderul `backend`:

```sh
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Schema MySQL existentă este administrată separat; migrările Alembic și `schema.sql` nu sunt destinate acestei baze.
