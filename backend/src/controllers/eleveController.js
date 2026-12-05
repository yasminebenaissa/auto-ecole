const bcrypt = require('bcryptjs');
const pool = require('../config/database');
const { httpError, withTx, updateQuery, moniteurCanSee, wrapExports } = require('../utils/helpers');

const ELEVE_BASE = `SELECT e.id, e.user_id, u.nom, u.prenom, u.email, u.telephone, u.photo_url, u.actif, u.created_at,
  e.date_naissance, e.seances_prevues, e.moniteur_id, mu.prenom || ' ' || mu.nom AS moniteur_nom,
  (SELECT COUNT(*) FROM reservations r WHERE r.eleve_id = e.id AND r.statut = 'TERMINEE')::int AS seances_effectuees,
  COALESCE((SELECT ROUND(SUM(l.niveau) * 100.0 / (4 * (SELECT COUNT(*) FROM competences))) FROM livret_apprentissage l WHERE l.eleve_id = e.id), 0)::int AS progression
  FROM eleves e JOIN users u ON u.id = e.user_id
  LEFT JOIN moniteurs m ON m.id = e.moniteur_id LEFT JOIN users mu ON mu.id = m.user_id`;
exports.ELEVE_BASE = ELEVE_BASE;

const one = async (id) => (await pool.query(`${ELEVE_BASE} WHERE e.id = $1`, [id])).rows[0];

exports.list = async (req, res) => {
  const where = [], v = [], q = req.query;
  if (req.user.role === 'MONITEUR') { v.push(req.user.id); where.push(`m.user_id = $${v.length}`); }
  if (q.q) { v.push(`%${q.q}%`); where.push(`(u.nom ILIKE $${v.length} OR u.prenom ILIKE $${v.length} OR u.email ILIKE $${v.length})`); }
  if (q.actif !== undefined) { v.push(q.actif === 'true'); where.push(`u.actif = $${v.length}`); }
  if (q.sans_moniteur === 'true') where.push('e.moniteur_id IS NULL');
  const { rows } = await pool.query(`${ELEVE_BASE} ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY u.nom, u.prenom`, v);
  res.json(rows);
};

exports.me = async (req, res) => {
  const { rows } = await pool.query(`${ELEVE_BASE} WHERE e.user_id = $1`, [req.user.id]);
  res.json(rows[0]);
};

exports.getOne = async (req, res) => {
  const e = await one(req.params.id);
  if (!e) throw httpError(404, 'Élève introuvable.');
  if (req.user.role === 'MONITEUR' && !(await moniteurCanSee(req.user.id, e.id))) throw httpError(403, 'Cet élève ne vous est pas affecté.');
  res.json(e);
};

exports.create = async (req, res) => {
  const b = req.body, hash = await bcrypt.hash(b.password, 12);
  const id = await withTx(async (c) => {
    const u = await c.query(`INSERT INTO users (email, password_hash, role, nom, prenom, telephone) VALUES (LOWER($1), $2, 'ELEVE', $3, $4, $5) RETURNING id`,
      [b.email, hash, b.nom, b.prenom, b.telephone || null]);
    const r = await c.query('INSERT INTO eleves (user_id, moniteur_id, seances_prevues, date_naissance) VALUES ($1,$2,$3,$4) RETURNING id',
      [u.rows[0].id, b.moniteur_id || null, b.seances_prevues || 20, b.date_naissance || null]);
    return r.rows[0].id;
  });
  res.status(201).json(await one(id));
};

exports.update = async (req, res) => {
  const cur = (await pool.query('SELECT user_id FROM eleves WHERE id = $1', [req.params.id])).rows[0];
  if (!cur) throw httpError(404, 'Élève introuvable.');
  await withTx(async (c) => {
    const q1 = updateQuery('users', cur.user_id, req.body, ['nom', 'prenom', 'email', 'telephone', 'actif']);
    const q2 = updateQuery('eleves', req.params.id, req.body, ['moniteur_id', 'seances_prevues', 'date_naissance']);
    if (q1) await c.query(q1.text, q1.values);
    if (q2) await c.query(q2.text, q2.values);
  });
  res.json(await one(req.params.id));
};

exports.remove = async (req, res) => {
  const r = await pool.query('UPDATE users SET actif = FALSE WHERE id = (SELECT user_id FROM eleves WHERE id = $1)', [req.params.id]);
  if (!r.rowCount) throw httpError(404, 'Élève introuvable.');
  res.json({ message: 'Compte désactivé.' });
};
wrapExports(exports);
