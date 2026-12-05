const pool = require('../config/database');
const { httpError, withTx, fmtDT, moniteurCanSee, wrapExports } = require('../utils/helpers');
const { notify } = require('../services/notifications');

const LIVRET_SQL = `SELECT c.id AS competence_id, c.code, c.nom, COALESCE(l.niveau, 0) AS niveau, l.commentaire, l.evalue_le
  FROM competences c LEFT JOIN livret_apprentissage l ON l.competence_id = c.id AND l.eleve_id = $1 ORDER BY c.id`;

exports.competences = async (req, res) => res.json((await pool.query('SELECT id, code, nom FROM competences ORDER BY id')).rows);

exports.livretMe = async (req, res) => {
  const e = (await pool.query('SELECT id FROM eleves WHERE user_id = $1', [req.user.id])).rows[0];
  res.json((await pool.query(LIVRET_SQL, [e.id])).rows);
};
exports.livretOf = async (req, res) => {
  if (req.user.role === 'MONITEUR' && !(await moniteurCanSee(req.user.id, req.params.eleveId))) throw httpError(403, 'Cet élève ne vous est pas affecté.');
  res.json((await pool.query(LIVRET_SQL, [req.params.eleveId])).rows);
};

exports.create = async (req, res) => {
  const { reservation_id, note_globale, commentaire, competences } = req.body;
  const id = await withTx(async (c) => {
    const r = (await c.query(`SELECT r.id, r.eleve_id, r.moniteur_id, r.statut, r.date_debut, e.user_id AS eleve_user_id, m.user_id AS moniteur_user_id
      FROM reservations r JOIN eleves e ON e.id = r.eleve_id JOIN moniteurs m ON m.id = r.moniteur_id WHERE r.id = $1 FOR UPDATE OF r`, [reservation_id])).rows[0];
    if (!r || r.moniteur_user_id !== req.user.id) throw httpError(403, 'Cette séance ne vous appartient pas.');
    if (r.statut === 'ANNULEE') throw httpError(409, 'Une séance annulée ne peut pas être évaluée.');
    const dup = await c.query('SELECT 1 FROM evaluations WHERE reservation_id = $1', [reservation_id]);
    if (dup.rowCount) throw httpError(409, 'Cette séance est déjà évaluée.');
    const ev = await c.query('INSERT INTO evaluations (reservation_id, eleve_id, moniteur_id, note_globale, commentaire) VALUES ($1,$2,$3,$4,$5) RETURNING id',
      [reservation_id, r.eleve_id, r.moniteur_id, note_globale, commentaire || null]);
    for (const k of competences) {
      await c.query(`INSERT INTO livret_apprentissage (eleve_id, competence_id, evaluation_id, niveau, commentaire, evalue_le) VALUES ($1,$2,$3,$4,$5,NOW())
        ON CONFLICT (eleve_id, competence_id) DO UPDATE SET niveau = EXCLUDED.niveau, commentaire = EXCLUDED.commentaire, evaluation_id = EXCLUDED.evaluation_id, evalue_le = NOW()`,
        [r.eleve_id, k.competence_id, ev.rows[0].id, k.niveau, k.commentaire || commentaire || null]);
    }
    await c.query(`UPDATE reservations SET statut = 'TERMINEE' WHERE id = $1`, [reservation_id]);
    await notify(c, r.eleve_user_id, 'EVALUATION', 'Nouvelle évaluation', `Votre séance du ${fmtDT(r.date_debut)} a été évaluée (${note_globale}/5).`);
    return ev.rows[0].id;
  });
  res.status(201).json({ id, message: 'Évaluation enregistrée.' });
};
wrapExports(exports);
