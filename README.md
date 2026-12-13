# Aplicație rezervări laboratoare

Frontendul și API-ul rulează împreună în backend la http://localhost:8000. Dezvoltarea locală poate folosi un server MySQL existent sau Docker Compose cu MySQL 8.4 și volum persistent.

## Pornire recomandată cu Docker

Din `backend`:

```sh
cp .env.example .env
```

Configurează în `.env` secrete unice și puternice pentru `JWT_SECRET`, `MYSQL_PASSWORD` și `MYSQL_ROOT_PASSWORD`, apoi rulează:

```sh
docker compose up --build -d
```

Detaliile transferului bazei MySQL existente și rulării fără Docker sunt în [`backend/LOCAL.md`](backend/LOCAL.md). MySQL din container este o bază separată: importă dump-ul existent dacă vrei să păstrezi datele. Datele containerului persistă în volumul Docker `mysql_data`.

## Date și funcții

- Conturile se citesc din `utilizatori`, iar parolele se verifică prin bcrypt. Domeniul și rolul trebuie să corespundă unei intrări din `domenii_permise`.
- Sălile se citesc din `sali`, rezervările din `rezervari`, iar mentenanța din `mentenanta`.
- MySQL DATETIME se interpretează în fusul `Europe/Bucharest`.
- Schema MySQL existentă este administrată separat; migrările Alembic și `backend/schema.sql` nu se aplică acestei baze.
- Configurațiile și parolele locale din `.env` sunt excluse din Git.
