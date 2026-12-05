-- AutoEcole Pro — schéma PostgreSQL
-- Création de la base : CREATE DATABASE autoecole_db;  puis : psql -U postgres -d autoecole_db -f database/schema.sql
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role          VARCHAR(10)  NOT NULL CHECK (role IN ('ELEVE','MONITEUR','ADMIN')),
  nom           VARCHAR(100) NOT NULL,
  prenom        VARCHAR(100) NOT NULL,
  telephone     VARCHAR(30),
  photo_url     TEXT,
  actif         BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE moniteurs (
  id            SERIAL PRIMARY KEY,
  user_id       INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  numero_permis VARCHAR(50),
  specialite    VARCHAR(100)
);

CREATE TABLE eleves (
  id              SERIAL PRIMARY KEY,
  user_id         INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  moniteur_id     INTEGER REFERENCES moniteurs(id) ON DELETE SET NULL,
  date_naissance  DATE,
  seances_prevues INTEGER NOT NULL DEFAULT 20 CHECK (seances_prevues >= 0)
);

CREATE TABLE vehicules (
  id              SERIAL PRIMARY KEY,
  immatriculation VARCHAR(20) NOT NULL UNIQUE,
  marque          VARCHAR(50) NOT NULL,
  modele          VARCHAR(50) NOT NULL,
  etat            VARCHAR(15) NOT NULL DEFAULT 'BON' CHECK (etat IN ('BON','A_VERIFIER','EN_PANNE')),
  disponible      BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE disponibilites (
  id          SERIAL PRIMARY KEY,
  moniteur_id INTEGER NOT NULL REFERENCES moniteurs(id) ON DELETE CASCADE,
  jour_semaine SMALLINT NOT NULL CHECK (jour_semaine BETWEEN 1 AND 7), -- 1 = lundi
  heure_debut TIME NOT NULL,
  heure_fin   TIME NOT NULL,
  CHECK (heure_fin > heure_debut)
);

CREATE TABLE reservations (
  id          SERIAL PRIMARY KEY,
  eleve_id    INTEGER NOT NULL REFERENCES eleves(id) ON DELETE CASCADE,
  moniteur_id INTEGER NOT NULL REFERENCES moniteurs(id),
  vehicule_id INTEGER REFERENCES vehicules(id),
  date_debut  TIMESTAMPTZ NOT NULL,
  date_fin    TIMESTAMPTZ NOT NULL,
  statut      VARCHAR(10) NOT NULL DEFAULT 'EN_ATTENTE'
              CHECK (statut IN ('EN_ATTENTE','CONFIRMEE','TERMINEE','ANNULEE')),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (date_fin > date_debut),
  -- Anti double-réservation garantie par la base, même en cas de requêtes simultanées :
  CONSTRAINT no_overlap_moniteur EXCLUDE USING gist
    (moniteur_id WITH =, tstzrange(date_debut, date_fin) WITH &&) WHERE (statut IN ('EN_ATTENTE','CONFIRMEE')),
  CONSTRAINT no_overlap_vehicule EXCLUDE USING gist
    (vehicule_id WITH =, tstzrange(date_debut, date_fin) WITH &&) WHERE (vehicule_id IS NOT NULL AND statut IN ('EN_ATTENTE','CONFIRMEE')),
  CONSTRAINT no_overlap_eleve EXCLUDE USING gist
    (eleve_id WITH =, tstzrange(date_debut, date_fin) WITH &&) WHERE (statut IN ('EN_ATTENTE','CONFIRMEE'))
);

CREATE TABLE competences (
  id   SERIAL PRIMARY KEY,
  code VARCHAR(40) NOT NULL UNIQUE,
  nom  VARCHAR(100) NOT NULL
);

CREATE TABLE evaluations (
  id             SERIAL PRIMARY KEY,
  reservation_id INTEGER NOT NULL UNIQUE REFERENCES reservations(id) ON DELETE CASCADE,
  eleve_id       INTEGER NOT NULL REFERENCES eleves(id) ON DELETE CASCADE,
  moniteur_id    INTEGER NOT NULL REFERENCES moniteurs(id),
  note_globale   SMALLINT CHECK (note_globale BETWEEN 0 AND 5),
  commentaire    TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE livret_apprentissage (
  id            SERIAL PRIMARY KEY,
  eleve_id      INTEGER NOT NULL REFERENCES eleves(id) ON DELETE CASCADE,
  competence_id INTEGER NOT NULL REFERENCES competences(id),
  evaluation_id INTEGER REFERENCES evaluations(id) ON DELETE SET NULL,
  niveau        SMALLINT NOT NULL DEFAULT 0 CHECK (niveau BETWEEN 0 AND 4),
  commentaire   TEXT,
  evalue_le     TIMESTAMPTZ,
  UNIQUE (eleve_id, competence_id)
);

CREATE TABLE notifications (
  id         SERIAL PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type       VARCHAR(30) NOT NULL,
  titre      VARCHAR(150) NOT NULL,
  message    TEXT,
  lue        BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE incidents (
  id          SERIAL PRIMARY KEY,
  vehicule_id INTEGER NOT NULL REFERENCES vehicules(id) ON DELETE CASCADE,
  moniteur_id INTEGER NOT NULL REFERENCES moniteurs(id),
  type        VARCHAR(50) NOT NULL,
  description TEXT NOT NULL,
  date_incident DATE NOT NULL DEFAULT CURRENT_DATE,
  photo_url   TEXT,
  statut      VARCHAR(10) NOT NULL DEFAULT 'OUVERT' CHECK (statut IN ('OUVERT','EN_COURS','RESOLU'))
);

CREATE TABLE paiements (
  id         SERIAL PRIMARY KEY,
  eleve_id   INTEGER NOT NULL REFERENCES eleves(id) ON DELETE CASCADE,
  montant    NUMERIC(10,2) NOT NULL CHECK (montant > 0),
  statut     VARCHAR(10) NOT NULL DEFAULT 'EN_ATTENTE' CHECK (statut IN ('EN_ATTENTE','PAYE','REFUSE')),
  methode    VARCHAR(30),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_reservations_eleve    ON reservations (eleve_id, date_debut);
CREATE INDEX idx_reservations_moniteur ON reservations (moniteur_id, date_debut);
CREATE INDEX idx_notifications_user    ON notifications (user_id, lue);
CREATE INDEX idx_eleves_moniteur       ON eleves (moniteur_id);

INSERT INTO competences (code, nom) VALUES
  ('DEMARRAGE','Démarrage'),('VITESSES','Changement de vitesse'),('STATIONNEMENT','Stationnement'),
  ('VILLE','Circulation en ville'),('CODE_ROUTE','Respect du code de la route'),
  ('ROUTE','Conduite sur route'),('MANOEUVRES','Manœuvres');

CREATE TABLE parametres (cle VARCHAR(50) PRIMARY KEY, valeur TEXT NOT NULL);
INSERT INTO parametres (cle, valeur) VALUES
  ('nom_auto_ecole','AutoEcole Pro'),('telephone',''),('adresse',''),('delai_annulation_h','24');
