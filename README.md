# Aplicație rezervări laboratoare

Frontendul și API-ul rulează împreună în backend la http://localhost:8000. Docker Compose pornește backend-ul și MySQL 8.4. La prima pornire cu un volum MySQL gol, schema și datele inițiale (domenii, utilizatori și săli) sunt create automat din `backend/initdb`.

## Pornire

Din folderul `backend`:

```sh
cp .env.example .env
```

Setează secrete unice și puternice în `.env`, apoi pornește serviciile:

```sh
docker compose up --build -d
```

Aceiași pași se folosesc pe un alt dispozitiv sau pe server. Fișierul `.env` nu se comite; baza de date este creată local în volumul Docker și nu este transportată prin `git clone`. Scripturile de inițializare rulează doar o dată pentru un volum gol. Vezi [`backend/LOCAL.md`](backend/LOCAL.md) pentru detalii.
