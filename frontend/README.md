## Frontend pentru rezervarea laboratoarelor

Interfață Single Page Application (SPA) în HTML5, CSS3 și JavaScript (ES6+), suport bilingv (RO/EN) și modul întunecat (dark mode). Nu include backend.

## Pornire

Necesită rularea backend-ului FastAPI pe http://localhost:8000. Deschide index.html direct în browser sau printr-un server HTTP local (ex. Live Server în VS Code).

Interfața se conectează automat la backend prin URL-ul configurat în app.js. Autentificarea se face prin POST /auth/login folosind adresele de email instituționale (@usv.ro, @student.usv.ro) și credențialele generate la seed/import. Tokenul JWT primit este stocat în localStorage și trimis în antetul Authorization: Bearer <token> pentru interogarea sălilor prin GET /rooms.

## Structură

index.html: Elementele DOM pentru căutare, filtrare laboratoare, hartă interactivă pe etaje (1–4) și formular de autentificare.

style.css: Stilizare aplicație, variabile CSS pentru modul luminos/întunecat și clase responsive.

app.js: Dicționar de traduceri translations, gestiune stare locală (currentLang, dateEtaje), manipulare DOM și integrare cu API-ul backend.

## Configurare

API_URL: Adresa serverului backend, implicit http://localhost:8000.

localStorage.token: Token-ul de acces JWT stocat după autentificarea cu succes.

localStorage.userRole: Rolul selectat în interfață (student, doctorand, profesor).

Interacțiune API

Rută apelată

Metodă

Descriere

/auth/login

POST

Trmite email și password; salvează access_token la succes.

/rooms

GET

Preluare listă laboratoare cu antet de autorizare Bearer.

Presupuneri și limite

Aplicația este concepută ca SPA fără framework-uri externe (Vanilla JS).

În lipsa conexiunii la backend sau a autentificării, harta pe etaje folosește datele locale de rezervă (dateEtaje).

Selectarea etajelor 1 și 4 de către utilizatorii cu rolul student afișează o alertă de avertizare privind accesul restricționat.