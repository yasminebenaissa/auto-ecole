const bcrypt = require('bcryptjs');
const pool = require('../config/database');
const { httpError, withTx, updateQuery, wrapExports } = require('../utils/helpers');

const BASE = `SELECT m.id, m.user_id, u.nom, u.prenom, u.email, u.telephone, u.photo_url, u.actif, u.created_at, m.numero_permis, m.specialite,
  (SELECT COUNT(*) FROM eleves e WHERE e.moniteur_id = m.id)::int AS nb_eleves,
  (SELECT COUNT(*) FROM reservations r WHERE r.moniteur_id = m.id AND r.statut = 'TERMINEE')::int AS nb_seances
  FROM moniteurs m JOIN users u ON u.id = m.user_id`;

const full = async (where, val) => {
  const m = (await pool.query(`${BASE} WHERE ${where}`, [val])).rows[0];
  if (!m) throw httpError(404, 'Moniteur introuvable.');
  m.vehicules = (await pool.query(`SELECT DISTINCT v.id, v.immatriculation, v.marque, v.modele, v.etat, v.disponible
    FROM reservations r JOIN vehicules v ON v.id = r.vehicule_id WHERE r.moniteur_id = $1`, [m.id])).rows;
  return m;
};

exports.list = async (req, res) => {
  const admin = req.user.role === 'ADMIN';
  const { rows } = await pool.query(`${BASE} WHERE ($1 OR u.actif) ORDER BY u.nom`, [admin]);
  res.json(admin ? rows : rows.map(({ email, telephone, ...r }) => r));
};
exports.me = async (req, res) => res.json(await full('m.user_id = $1', req.user.id));
exports.getOne = async (req, res) => res.json(await full('m.id = $1', req.params.id));

exports.create = async (req, res) => {
  const b = req.body, hash = await bcrypt.hash(b.password, 12);
  const id = await withTx(async (c) => {
    const u = await c.query(`INSERT INTO users (email, password_hash, role, nom, prenom, telephone) VALUES (LOWER($1), $2, 'MONITEUR', $3, $4, $5) RETURNING id`,
      [b.email, hash, b.nom, b.prenom, b.telephone || null]);
    return (await c.query('INSERT INTO moniteurs (user_id, numero_permis, specialite) VALUES ($1,$2,$3) RETURNING id',
      [u.rows[0].id, b.numero_permis || null, b.specialite || null])).rows[0].id;
  });
  res.status(201).json(await full('m.id = $1', id));
};

exports.update = async (req, res) => {
  const cur = (await pool.query('SELECT user_id FROM moniteurs WHERE id = $1', [req.params.id])).rows[0];
  if (!cur) throw httpError(404, 'Moniteur introuvable.');
  await withTx(async (c) => {
    const q1 = updateQuery('users', cur.user_id, req.body, ['nom', 'prenom', 'email', 'telephone', 'actif']);
    const q2 = updateQuery('moniteurs', req.params.id, req.body, ['numero_permis', 'specialite']);
    if (q1) await c.query(q1.text, q1.values);
    if (q2) await c.query(q2.text, q2.values);
  });
  res.json(await full('m.id = $1', req.params.id));
};

exports.assign = async (req, res) => {
  const ids = (req.body.eleve_ids || []).map(Number).filter(Number.isInteger);
  await pool.query('UPDATE eleves SET moniteur_id = $1 WHERE id = ANY($2::int[])', [req.params.id, ids]);
  res.json({ message: `${ids.length} élève(s) affecté(s).` });
};

exports.remove = async (req, res) => {
  const r = await pool.query('UPDATE users SET actif = FALSE WHERE id = (SELECT user_id FROM moniteurs WHERE id = $1)', [req.params.id]);
  if (!r.rowCount) throw httpError(404, 'Moniteur introuvable.');
  res.json({ message: 'Compte désactivé.' });
};
wrapExports(exports);
