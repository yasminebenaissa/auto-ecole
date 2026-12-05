const { body, query } = require('express-validator');
const need = (f, m) => body(f).trim().notEmpty().withMessage(m);
const statuts = ['EN_ATTENTE', 'CONFIRMEE', 'TERMINEE', 'ANNULEE'];

exports.user = [
  need('nom', 'Le nom est requis.'), need('prenom', 'Le prénom est requis.'),
  body('email').isEmail().withMessage('Email invalide.'),
  body('password').isLength({ min: 8 }).withMessage('Mot de passe : 8 caractères minimum.'),
  body('telephone').optional({ values: 'falsy' }).matches(/^[0-9+\s().-]{8,20}$/).withMessage('Téléphone invalide.'),
];
exports.slots = [query('moniteur_id').isInt().withMessage('moniteur_id requis.'), query('date').isISO8601().withMessage('Date invalide (AAAA-MM-JJ).')];
exports.reservation = [body('moniteur_id').isInt().withMessage('Moniteur requis.'), body('date_debut').isISO8601().withMessage('Date invalide.'),
  body('eleve_id').optional({ values: 'falsy' }).isInt(), body('vehicule_id').optional({ values: 'null' }).isInt()];
exports.reservationUpdate = [body('statut').optional().isIn(statuts).withMessage('Statut invalide.'), body('date_debut').optional().isISO8601()];
exports.evaluation = [body('reservation_id').isInt().withMessage('Séance requise.'), body('note_globale').isInt({ min: 1, max: 5 }).withMessage('Note de 1 à 5.'),
  body('competences').isArray({ min: 1 }).withMessage('Évaluez au moins une compétence.'),
  body('competences.*.competence_id').isInt(), body('competences.*.niveau').isInt({ min: 0, max: 4 })];
exports.vehicule = [need('immatriculation', 'Immatriculation requise.'), need('marque', 'Marque requise.'), need('modele', 'Modèle requis.'),
  body('etat').optional().isIn(['BON', 'A_VERIFIER', 'EN_PANNE']).withMessage('État invalide.')];
exports.incident = [body('vehicule_id').isInt().withMessage('Véhicule requis.'), need('type', 'Type requis.'), need('description', 'Description requise.'),
  body('date_incident').optional({ values: 'falsy' }).isISO8601().withMessage('Date invalide.')];
exports.paiement = [body('eleve_id').isInt().withMessage('Élève requis.'), body('montant').isFloat({ gt: 0 }).withMessage('Montant invalide.'),
  body('statut').optional().isIn(['EN_ATTENTE', 'PAYE', 'REFUSE'])];
