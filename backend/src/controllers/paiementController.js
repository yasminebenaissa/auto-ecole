const pool = require('../config/database');
const { httpError, wrapExports } = require('../utils/helpers');

const BASE = `SELECT p.id, p.eleve_id, p.montant::float AS montant, p.statut, p.methode, p.created_at, u.prenom || ' ' || u.nom AS eleve_nom
  FROM paiements p JOIN eleves e ON e.id = p.eleve_id JOIN users u ON u.id = e.user_id`;

exports.list = async (req, res) => {
  const where = [], v = [];
  if (req.user.role === 'ELEVE') { v.push(req.user.id); where.push(`e.user_id = $${v.length}`); }
  if (req.query.statut) { v.push(req.query.statut); where.push(`p.statut = $${v.length}`); }
  if (req.query.eleve_id) { v.push(req.query.eleve_id); where.push(`p.eleve_id = $${v.length}`); }
  res.json((await pool.query(`${BASE} ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY p.created_at DESC, p.id DESC`, v)).rows);
};
exports.stats = async (req, res) => {
  const t = (await pool.query(`SELECT COALESCE(SUM(montant) FILTER (WHERE statut = 'PAYE'), 0)::float AS encaisse,
    COALESCE(SUM(montant) FILTER (WHERE statut = 'EN_ATTENTE'), 0)::float AS en_attente,
    COALESCE(SUM(montant) FILTER (WHERE statut = 'REFUSE'), 0)::float AS refuse, COUNT(*)::int AS total FROM paiements`)).rows[0];
  t.mensuel = (await pool.query(`SELECT to_char(date_trunc('month', created_at), 'MM/YY') AS label, SUM(montant)::float AS value FROM paiements
    WHERE statut = 'PAYE' AND created_at > NOW() - interval '6 months' GROUP BY date_trunc('month', created_at) ORDER BY date_trunc('month', created_at)`)).rows;
  res.json(t);
};
exports.create = async (req, res) => {
  const b = req.body;
  const { rows } = await pool.query('INSERT INTO paiements (eleve_id, montant, statut, methode) VALUES ($1,$2,$3,$4) RETURNING id',
    [b.eleve_id, b.montant, b.statut || 'EN_ATTENTE', b.methode || null]);
  res.status(201).json((await pool.query(`${BASE} WHERE p.id = $1`, [rows[0].id])).rows[0]);
};
exports.update = async (req, res) => {
  if (!['EN_ATTENTE', 'PAYE', 'REFUSE'].includes(req.body.statut)) throw httpError(422, 'Statut invalide.');
  const r = await pool.query('UPDATE paiements SET statut = $1 WHERE id = $2', [req.body.statut, req.params.id]);
  if (!r.rowCount) throw httpError(404, 'Paiement introuvable.');
  res.json((await pool.query(`${BASE} WHERE p.id = $1`, [req.params.id])).rows[0]);
};
wrapExports(exports);
