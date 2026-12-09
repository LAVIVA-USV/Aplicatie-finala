USE rezervare_laboratoare;
INSERT IGNORE INTO domenii_permise (domeniu,rol) VALUES ('usv.ro','profesor'),('student.usv.ro','student');
INSERT IGNORE INTO utilizatori (email,nume,rol,parola_hash) VALUES
('elena.popescu@usv.ro','Elena Popescu','profesor','$2b$10$wqF7kLh0ZumYdoBAj0j5V.0qAGAK2QGfSJiW6kIWuY4ZwJ2B3srZK'),
('andrei.dumitrescu@usv.ro','Andrei Dumitrescu','profesor','$2b$10$uL.nmeKDW2KB0ekw4UWTcuyfa6LPFzvERNYu6GvYRpXTXo2nKC0I.'),
('ioana.marinescu@usv.ro','Ioana Marinescu','profesor','$2b$10$eV3tmpGU1ukT8QyGzRXfJeTQQ1BMxg5OU0W.YZCQaHNOAYOQzuvgq'),
('radu.georgescu@student.usv.ro','Radu Georgescu','student','$2b$10$lKNNEZ7Hm5fS5sc4JTC4LeromxEteStUORynPfYvlFjKn2EE8QnFi'),
('maria.stan@student.usv.ro','Maria Stan','student','$2b$10$2.c33ZbE15MftfrpKzmSLuZqICOCZ42PsEE1lvZOwa4TGHZNbB7Hi'),
('alexandru.toma@student.usv.ro','Alexandru Toma','student','$2b$10$K9mPu95dkUzo2qHz/Zj8muyYdZHpuB4svMH03ntdf.fzX1.iai4Ay'),
('cristina.pavel@student.usv.ro','Cristina Pavel','student','$2b$10$mC/CoWcVgV08x2A9F4GXYOBkSfm6PmGTxnLWQAkqdl2EXlljMLE4i'),
('daniel.munteanu@student.usv.ro','Daniel Munteanu','student','$2b$10$IUKiKNiS2zNiZx3pp8qwIOxsLP7MlowavpSj1H838wkiuN6fYeI9C'),
('ana.constantin@student.usv.ro','Ana Constantin','student','$2b$10$fpT0qC5XE73Tp1aLg04PsuUinL04Qkb7NeXV0min9Cnlw5sSAChxa'),
('vlad.dobre@student.usv.ro','Vlad Dobre','student','$2b$10$CemRm3aOfVigPdEvhGtWFuvs3PkjNkQu8AYrINQ3PTuJavZ9i3tsi'),
('teodora.lazar@student.usv.ro','Teodora Lazăr','student','$2b$10$pvKNR.0Y0Rp2xxyHYD6YReM5pJocmCu7twyzUY5aa.jbY.d6xft.G');
INSERT IGNORE INTO sali (nume,cladire,capacitate,activa) VALUES
('201','Corp A',30,TRUE),('202','Corp A',24,TRUE),('203','Corp A',20,TRUE),('204','Corp A',16,TRUE),('205','Corp A',28,TRUE),('206','Corp A',32,TRUE),('207','Corp A',18,TRUE),('208','Corp A',25,TRUE),('209','Corp A',22,TRUE),
('301','Corp A',30,TRUE),('302','Corp A',24,TRUE),('303','Corp A',20,TRUE),('304','Corp A',16,TRUE),('305','Corp A',28,TRUE),('306','Corp A',32,TRUE),('307','Corp A',18,TRUE),('308','Corp A',25,TRUE),('309','Corp A',22,TRUE);
