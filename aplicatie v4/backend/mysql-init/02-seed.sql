USE rezervare_laboratoare;

-- Domeniile necesare autentificării; utilizatorii se adaugă separat cu parola hash.
INSERT INTO domenii_permise (domeniu, rol) VALUES
  ('usv.ro', 'profesor'),
  ('student.usv.ro', 'student')
ON DUPLICATE KEY UPDATE rol=VALUES(rol);

-- Săli demonstrative pentru harta Corp C. Ajustează capacitățile conform inventarului real.
INSERT INTO sali (nume, cladire, capacitate, activa) VALUES
  ('C201','Corp C',30,TRUE), ('C202','Corp C',28,TRUE), ('C203','Corp C',24,TRUE), ('C204','Corp C',20,TRUE),
  ('C301','Corp C',30,TRUE), ('C302','Corp C',28,TRUE), ('C303','Corp C',24,TRUE), ('C304','Corp C',20,TRUE),
  ('C401','Corp C',30,TRUE), ('C402','Corp C',28,TRUE), ('C403','Corp C',24,TRUE), ('C404','Corp C',20,TRUE)
ON DUPLICATE KEY UPDATE cladire=VALUES(cladire), capacitate=VALUES(capacitate), activa=VALUES(activa);

-- Conturi demo pentru testare. Parolele în clar sunt păstrate numai în CONTURI_DEMO.txt.
INSERT IGNORE INTO utilizatori (email,nume,rol,parola_hash) VALUES
  ('demo.profesor@usv.ro','Profesor Demo','profesor','$2b$12$f8SxDrzQis19SMZZaRfeFuk8yFpG/K6cxtOUUIxxk2H/iD55G6owm'),
  ('demo.student@student.usv.ro','Student Demo','student','$2b$12$9Qj8g9QUlHSpPr7STaUlTO6jnQ/mHNoUYWyXTXz8K.ld529NV4Wia');
