const pool = require('../config/database');
const { httpError, updateQuery, wrapExports } = require('../utils/helpers');

const BASE = `SELECT v.*, (SELECT COUNT(*) FROM incidents i WHERE i.vehicule_id = v.id)::int AS nb_incidents FROM vehicules v`;

exports.list = async (req, res) => res.json((await pool.query(`${BASE} ORDER BY v.marque, v.modele`)).rows);
exports.getOne = async (req, res) => {
  const v = (await pool.query(`${BASE} WHERE v.id = $1`, [req.params.id])).rows[0];
  if (!v) throw httpError(404, 'Véhicule introuvable.');
  res.json(v);
};
exports.create = async (req, res) => {
  const b = req.body;
  const { rows } = await pool.query('INSERT INTO vehicules (immatriculation, marque, modele, etat, disponible) VALUES ($1,$2,$3,$4,$5) RETURNING id',
    [b.immatriculation.toUpperCase(), b.marque, b.modele, b.etat || 'BON', b.disponible !== false]);
  res.status(201).json((await pool.query(`${BASE} WHERE v.id = $1`, [rows[0].id])).rows[0]);
};
exports.update = async (req, res) => {
  const q = updateQuery('vehicules', req.params.id, req.body, ['immatriculation', 'marque', 'modele', 'etat', 'disponible']);
  if (q) await pool.query(q.text, q.values);
  const v = (await pool.query(`${BASE} WHERE v.id = $1`, [req.params.id])).rows[0];
  if (!v) throw httpError(404, 'Véhicule introuvable.');
  res.json(v);
};
exports.remove = async (req, res) => {
  const r = await pool.query('DELETE FROM vehicules WHERE id = $1', [req.params.id]);
  if (!r.rowCount) throw httpError(404, 'Véhicule introuvable.');
  res.json({ message: 'Véhicule supprimé.' });
};
wrapExports(exports);
