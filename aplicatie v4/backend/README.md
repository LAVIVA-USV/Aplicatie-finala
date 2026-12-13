# Backend MySQL

Configurația activă și instrucțiunile sunt în `../README.md` și `LOCAL.md`.
Adaptorul `app/routers/mysql_api.py` lucrează cu schema existentă `rezervare_laboratoare`, fără crearea sau ștergerea tabelelor. Routerul PostgreSQL rămâne disponibil numai când `DATABASE_URL` este configurat explicit pentru PostgreSQL.

Autentificarea returnează rolul real din baza de date. Schimbarea parolei salvează un hash bcrypt și invalidează tokenurile emise pentru hash-ul anterior.
Rutele de administrare și aprobare din vechea schemă PostgreSQL nu sunt expuse pe conexiunea MySQL, care nu are acele roluri și câmpuri.

Verificările pentru schema MySQL se rulează din backend cu python -m pytest mysql_tests -q. Folosesc tabele temporare pe conexiunea de test, cu date sintetice, fără modificarea tabelelor aplicației.
