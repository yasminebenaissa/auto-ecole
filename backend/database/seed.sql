-- Données de démonstration. Mot de passe de tous les comptes : Password123!
-- À exécuter UNE SEULE FOIS sur une base vide (après schema.sql).
INSERT INTO users (email, password_hash, role, nom, prenom, telephone) VALUES
 ('admin@autoecole.tn',     '$2b$10$f.HT/Tvi/d.zd630/uUX1ucNaYivrFdEYdfh8E59VqQTxzKbgtvHe', 'ADMIN',    'Trabelsi', 'Karim',   '+21620000001'),
 ('moniteur1@autoecole.tn', '$2b$10$f.HT/Tvi/d.zd630/uUX1ucNaYivrFdEYdfh8E59VqQTxzKbgtvHe', 'MONITEUR', 'Gharbi',   'Nabil',   '+21620000002'),
 ('moniteur2@autoecole.tn', '$2b$10$f.HT/Tvi/d.zd630/uUX1ucNaYivrFdEYdfh8E59VqQTxzKbgtvHe', 'MONITEUR', 'Mansour',  'Leila',   '+21620000003'),
 ('eleve1@autoecole.tn',    '$2b$10$f.HT/Tvi/d.zd630/uUX1ucNaYivrFdEYdfh8E59VqQTxzKbgtvHe', 'ELEVE',    'Ben Ali',  'Sami',    '+21620000011'),
 ('eleve2@autoecole.tn',    '$2b$10$f.HT/Tvi/d.zd630/uUX1ucNaYivrFdEYdfh8E59VqQTxzKbgtvHe', 'ELEVE',    'Jlassi',   'Amira',   '+21620000012'),
 ('eleve3@autoecole.tn',    '$2b$10$f.HT/Tvi/d.zd630/uUX1ucNaYivrFdEYdfh8E59VqQTxzKbgtvHe', 'ELEVE',    'Hamdi',    'Yassine', '+21620000013');

INSERT INTO moniteurs (user_id, numero_permis, specialite) SELECT id, 'PM-' || id, 'Conduite catégorie B' FROM users WHERE role = 'MONITEUR';
INSERT INTO eleves (user_id, moniteur_id, seances_prevues)
  SELECT u.id, (SELECT m.id FROM moniteurs m JOIN users mu ON mu.id = m.user_id
                WHERE mu.email = CASE WHEN u.email = 'eleve3@autoecole.tn' THEN 'moniteur2@autoecole.tn' ELSE 'moniteur1@autoecole.tn' END), 20
  FROM users u WHERE u.role = 'ELEVE';

INSERT INTO vehicules (immatriculation, marque, modele, etat, disponible) VALUES
 ('123 TUN 4567', 'Renault', 'Clio', 'BON', TRUE), ('234 TUN 8910', 'Peugeot', '208', 'BON', TRUE), ('345 TUN 1112', 'Dacia', 'Sandero', 'A_VERIFIER', TRUE);

INSERT INTO disponibilites (moniteur_id, jour_semaine, heure_debut, heure_fin)
  SELECT m.id, d, t.a, t.b FROM moniteurs m CROSS JOIN generate_series(1, 6) d
  CROSS JOIN (VALUES ('08:00'::time, '12:00'::time), ('14:00'::time, '18:00'::time)) t(a, b);

DO $$
DECLARE e1 int; e2 int; e3 int; m1 int; m2 int; v1 int; v2 int; r1 int; r2 int; ev1 int; ev2 int; u_e1 int; u_m1 int; u_ad int;
  tz text := 'Africa/Tunis';
BEGIN
  SELECT e.id, u.id INTO e1, u_e1 FROM eleves e JOIN users u ON u.id = e.user_id WHERE u.email = 'eleve1@autoecole.tn';
  SELECT e.id INTO e2 FROM eleves e JOIN users u ON u.id = e.user_id WHERE u.email = 'eleve2@autoecole.tn';
  SELECT e.id INTO e3 FROM eleves e JOIN users u ON u.id = e.user_id WHERE u.email = 'eleve3@autoecole.tn';
  SELECT m.id, u.id INTO m1, u_m1 FROM moniteurs m JOIN users u ON u.id = m.user_id WHERE u.email = 'moniteur1@autoecole.tn';
  SELECT m.id INTO m2 FROM moniteurs m JOIN users u ON u.id = m.user_id WHERE u.email = 'moniteur2@autoecole.tn';
  SELECT id INTO u_ad FROM users WHERE email = 'admin@autoecole.tn';
  SELECT id INTO v1 FROM vehicules WHERE immatriculation = '123 TUN 4567';
  SELECT id INTO v2 FROM vehicules WHERE immatriculation = '234 TUN 8910';

  INSERT INTO reservations (eleve_id, moniteur_id, vehicule_id, date_debut, date_fin, statut) VALUES
    (e1, m1, v1, ((CURRENT_DATE - 7) + TIME '09:00') AT TIME ZONE tz, ((CURRENT_DATE - 7) + TIME '10:00') AT TIME ZONE tz, 'TERMINEE') RETURNING id INTO r1;
  INSERT INTO reservations (eleve_id, moniteur_id, vehicule_id, date_debut, date_fin, statut) VALUES
    (e1, m1, v1, ((CURRENT_DATE - 3) + TIME '09:00') AT TIME ZONE tz, ((CURRENT_DATE - 3) + TIME '10:00') AT TIME ZONE tz, 'TERMINEE') RETURNING id INTO r2;
  INSERT INTO reservations (eleve_id, moniteur_id, vehicule_id, date_debut, date_fin, statut) VALUES
    (e1, m1, v1, ((CURRENT_DATE + 2) + TIME '10:00') AT TIME ZONE tz, ((CURRENT_DATE + 2) + TIME '11:00') AT TIME ZONE tz, 'CONFIRMEE'),
    (e2, m1, v2, ((CURRENT_DATE + 2) + TIME '11:00') AT TIME ZONE tz, ((CURRENT_DATE + 2) + TIME '12:00') AT TIME ZONE tz, 'EN_ATTENTE'),
    (e3, m2, v2, ((CURRENT_DATE + 3) + TIME '15:00') AT TIME ZONE tz, ((CURRENT_DATE + 3) + TIME '16:00') AT TIME ZONE tz, 'CONFIRMEE'),
    (e2, m1, v1, ((CURRENT_DATE - 2) + TIME '14:00') AT TIME ZONE tz, ((CURRENT_DATE - 2) + TIME '15:00') AT TIME ZONE tz, 'ANNULEE');

  INSERT INTO evaluations (reservation_id, eleve_id, moniteur_id, note_globale, commentaire) VALUES (r1, e1, m1, 3, 'Bon début, penser à regarder les rétroviseurs.') RETURNING id INTO ev1;
  INSERT INTO evaluations (reservation_id, eleve_id, moniteur_id, note_globale, commentaire) VALUES (r2, e1, m1, 4, 'Progrès nets en circulation urbaine.') RETURNING id INTO ev2;
  INSERT INTO livret_apprentissage (eleve_id, competence_id, evaluation_id, niveau, commentaire, evalue_le)
    SELECT e1, c.id, ev2, x.niveau, x.com, NOW() - interval '3 days'
    FROM (VALUES ('DEMARRAGE', 4, 'Démarrage maîtrisé.'), ('VITESSES', 3, 'Changements fluides.'), ('VILLE', 2, 'À consolider aux carrefours.'), ('STATIONNEMENT', 1, 'Premières notions.')) x(code, niveau, com)
    JOIN competences c ON c.code = x.code;

  INSERT INTO notifications (user_id, type, titre, message, lue) VALUES
    (u_e1, 'RESERVATION', 'Réservation confirmée', 'Votre prochaine séance est confirmée.', FALSE),
    (u_e1, 'EVALUATION', 'Nouvelle évaluation', 'Votre séance a été évaluée (4/5).', FALSE),
    (u_m1, 'RESERVATION', 'Nouvelle réservation', 'Une séance a été réservée avec vous.', FALSE),
    (u_ad, 'RESERVATION', 'Réservation à confirmer', 'Une séance est en attente de confirmation.', FALSE);

  INSERT INTO paiements (eleve_id, montant, statut, methode) VALUES (e1, 300, 'PAYE', 'Espèces'), (e2, 150, 'EN_ATTENTE', 'Virement'), (e3, 300, 'PAYE', 'Carte');
  INSERT INTO incidents (vehicule_id, moniteur_id, type, description, date_incident, statut)
    SELECT v.id, m1, 'Pneu', 'Usure anormale du pneu avant gauche.', CURRENT_DATE - 1, 'OUVERT' FROM vehicules v WHERE v.immatriculation = '345 TUN 1112';
END $$;
