const pool = require('../config/database');
const { httpError, moniteurIdOf, wrapExports } = require('../utils/helpers');
const { notifyAdmins } = require('../services/notifications');

const BASE = `SELECT i.id, i.vehicule_id, i.moniteur_id, i.type, i.description, i.date_incident, i.photo_url, i.statut,
  v.marque || ' ' || v.modele AS vehicule_nom, v.immatriculation, mu.prenom || ' ' || mu.nom AS moniteur_nom
  FROM incidents i JOIN vehicules v ON v.id = i.vehicule_id JOIN moniteurs m ON m.id = i.moniteur_id JOIN users mu ON mu.id = m.user_id`;

exports.list = async (req, res) => {
  const where = [], v = [];
  if (req.user.role === 'MONITEUR') { v.push(req.user.id); where.push(`m.user_id = $${v.length}`); }
  if (req.query.vehicule_id) { v.push(req.query.vehicule_id); where.push(`i.vehicule_id = $${v.length}`); }
  if (req.query.statut) { v.push(req.query.statut); where.push(`i.statut = $${v.length}`); }
  const { rows } = await pool.query(`${BASE} ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY i.date_incident DESC, i.id DESC`, v);
  res.json(rows);
};

exports.create = async (req, res) => {
  const b = req.body;
  if (b.photo_url && b.photo_url.length > 900000) throw httpError(413, 'Photo trop volumineuse.');
  const mid = await moniteurIdOf(req.user.id);
  const { rows } = await pool.query(`INSERT INTO incidents (vehicule_id, moniteur_id, type, description, date_incident, photo_url)
    VALUES ($1,$2,$3,$4,COALESCE($5::date, CURRENT_DATE),$6) RETURNING id`, [b.vehicule_id, mid, b.type, b.description, b.date_incident || null, b.photo_url || null]);
  await pool.query(`UPDATE vehicules SET etat = 'A_VERIFIER' WHERE id = $1 AND etat = 'BON'`, [b.vehicule_id]);
  await notifyAdmins(pool, 'INCIDENT', 'Incident véhicule', `${b.type} signalé par ${req.user.prenom} ${req.user.nom}.`);
  res.status(201).json((await pool.query(`${BASE} WHERE i.id = $1`, [rows[0].id])).rows[0]);
};

exports.update = async (req, res) => {
  if (!['OUVERT', 'EN_COURS', 'RESOLU'].includes(req.body.statut)) throw httpError(422, 'Statut invalide.');
  const r = await pool.query('UPDATE incidents SET statut = $1 WHERE id = $2', [req.body.statut, req.params.id]);
  if (!r.rowCount) throw httpError(404, 'Incident introuvable.');
  res.json((await pool.query(`${BASE} WHERE i.id = $1`, [req.params.id])).rows[0]);
};
wrapExports(exports);
