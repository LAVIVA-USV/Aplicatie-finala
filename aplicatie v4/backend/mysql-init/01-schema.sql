USE rezervare_laboratoare;

CREATE TABLE IF NOT EXISTS domenii_permise (
  id INT AUTO_INCREMENT PRIMARY KEY,
  domeniu VARCHAR(100) NOT NULL UNIQUE,
  rol ENUM('student','profesor','doctorand') NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS utilizatori (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(150) NOT NULL UNIQUE,
  nume VARCHAR(100) NOT NULL,
  rol ENUM('student','profesor','doctorand') NOT NULL,
  parola_hash VARCHAR(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sali (
  nume VARCHAR(100) PRIMARY KEY,
  cladire VARCHAR(100) NOT NULL DEFAULT 'Corp C',
  capacitate INT NOT NULL,
  activa BOOLEAN NOT NULL DEFAULT TRUE,
  CONSTRAINT chk_sali_capacitate CHECK (capacitate > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS mentenanta (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sala_nume VARCHAR(100) NOT NULL,
  start_at DATETIME NOT NULL,
  end_at DATETIME NOT NULL,
  motiv TEXT,
  CONSTRAINT chk_mentenanta_interval CHECK (end_at > start_at),
  CONSTRAINT fk_mentenanta_sala FOREIGN KEY (sala_nume) REFERENCES sali(nume) ON UPDATE CASCADE,
  INDEX idx_mentenanta_sala_timp (sala_nume,start_at,end_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS rezervari (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sala_nume VARCHAR(100) NOT NULL,
  utilizator_id INT NOT NULL,
  start_at DATETIME NOT NULL,
  end_at DATETIME NOT NULL,
  status ENUM('confirmata','in_asteptare','respinsa','anulata') NOT NULL DEFAULT 'confirmata',
  creat_la DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_rezervari_interval CHECK (end_at > start_at),
  CONSTRAINT fk_rezervari_sala FOREIGN KEY (sala_nume) REFERENCES sali(nume) ON UPDATE CASCADE,
  CONSTRAINT fk_rezervari_utilizator FOREIGN KEY (utilizator_id) REFERENCES utilizatori(id),
  INDEX idx_rezervari_sala_timp (sala_nume,start_at,end_at,status),
  INDEX idx_rezervari_user_timp (utilizator_id,start_at,end_at,status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DELIMITER $$
CREATE TRIGGER trg_rezervari_no_overlap_insert BEFORE INSERT ON rezervari FOR EACH ROW
BEGIN
  IF NEW.status IN ('confirmata','in_asteptare') AND EXISTS (
    SELECT 1 FROM rezervari r WHERE r.sala_nume=NEW.sala_nume
      AND r.status IN ('confirmata','in_asteptare')
      AND NEW.start_at < r.end_at AND NEW.end_at > r.start_at
  ) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Sala este deja rezervata in acest interval.';
  END IF;
END$$
CREATE TRIGGER trg_rezervari_no_overlap_update BEFORE UPDATE ON rezervari FOR EACH ROW
BEGIN
  IF NEW.status IN ('confirmata','in_asteptare') AND EXISTS (
    SELECT 1 FROM rezervari r WHERE r.sala_nume=NEW.sala_nume AND r.id<>NEW.id
      AND r.status IN ('confirmata','in_asteptare')
      AND NEW.start_at < r.end_at AND NEW.end_at > r.start_at
  ) THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT='Sala este deja rezervata in acest interval.';
  END IF;
END$$
DELIMITER ;
