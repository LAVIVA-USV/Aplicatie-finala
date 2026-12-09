CREATE DATABASE IF NOT EXISTS rezervare_laboratoare CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE rezervare_laboratoare;

CREATE TABLE IF NOT EXISTS domenii_permise (
  id INT AUTO_INCREMENT PRIMARY KEY,
  domeniu VARCHAR(100) NOT NULL UNIQUE,
  rol ENUM('student','profesor','doctorand') NOT NULL
);
CREATE TABLE IF NOT EXISTS utilizatori (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(150) NOT NULL UNIQUE,
  nume VARCHAR(100) NOT NULL,
  rol ENUM('student','profesor','doctorand') NOT NULL,
  parola_hash VARCHAR(255) NOT NULL
);
CREATE TABLE IF NOT EXISTS sali (
  nume VARCHAR(100) PRIMARY KEY,
  cladire VARCHAR(100),
  capacitate INT CHECK (capacitate > 0),
  activa BOOLEAN NOT NULL DEFAULT TRUE
);
CREATE TABLE IF NOT EXISTS mentenanta (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sala_nume VARCHAR(100) NOT NULL,
  start_at DATETIME NOT NULL,
  end_at DATETIME NOT NULL,
  motiv TEXT,
  CHECK (end_at > start_at),
  FOREIGN KEY (sala_nume) REFERENCES sali(nume) ON UPDATE CASCADE
);
CREATE TABLE IF NOT EXISTS rezervari (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sala_nume VARCHAR(100) NOT NULL,
  utilizator_id INT NOT NULL,
  start_at DATETIME NOT NULL,
  end_at DATETIME NOT NULL,
  status ENUM('confirmata','anulata') NOT NULL DEFAULT 'confirmata',
  creat_la DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (end_at > start_at),
  FOREIGN KEY (sala_nume) REFERENCES sali(nume) ON UPDATE CASCADE,
  FOREIGN KEY (utilizator_id) REFERENCES utilizatori(id),
  INDEX idx_rezervari_sala_timp (sala_nume,start_at,end_at),
  INDEX idx_rezervari_user (utilizator_id)
);
DELIMITER $$
CREATE TRIGGER trg_rezervari_no_overlap_insert BEFORE INSERT ON rezervari FOR EACH ROW
BEGIN
  IF NEW.status='confirmata' AND EXISTS (SELECT 1 FROM rezervari r WHERE r.sala_nume=NEW.sala_nume AND r.status='confirmata' AND NEW.start_at<r.end_at AND NEW.end_at>r.start_at) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Sala este deja rezervata in acest interval.';
  END IF;
END$$
CREATE TRIGGER trg_rezervari_no_overlap_update BEFORE UPDATE ON rezervari FOR EACH ROW
BEGIN
  IF NEW.status='confirmata' AND EXISTS (SELECT 1 FROM rezervari r WHERE r.sala_nume=NEW.sala_nume AND r.id<>NEW.id AND r.status='confirmata' AND NEW.start_at<r.end_at AND NEW.end_at>r.start_at) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Sala este deja rezervata in acest interval.';
  END IF;
END$$
DELIMITER ;
CREATE OR REPLACE VIEW disponibilitate_sali AS
SELECT s.nume,s.cladire,CASE WHEN s.activa=FALSE THEN 'inactiva'
 WHEN EXISTS(SELECT 1 FROM mentenanta m WHERE m.sala_nume=s.nume AND NOW() BETWEEN m.start_at AND m.end_at) THEN 'mentenanta'
 WHEN EXISTS(SELECT 1 FROM rezervari r WHERE r.sala_nume=s.nume AND r.status='confirmata' AND NOW() BETWEEN r.start_at AND r.end_at) THEN 'ocupata'
 ELSE 'libera' END AS stare FROM sali s;
CREATE OR REPLACE VIEW istoric_sali AS
SELECT r.sala_nume AS sala,u.nume AS utilizator,u.email,u.rol,r.start_at,r.end_at,r.status
FROM rezervari r JOIN utilizatori u ON u.id=r.utilizator_id;
