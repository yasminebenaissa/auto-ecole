const pool = require('../config/database');
const { httpError, wrapExports } = require('../utils/helpers');

const KEYS = ['nom_auto_ecole', 'telephone', 'adresse', 'delai_annulation_h'];

exports.getParams = async (req, res) => {
  const { rows } = await pool.query('SELECT cle, valeur FROM parametres');
  res.json(Object.fromEntries(rows.map((r) => [r.cle, r.valeur])));
};
exports.setParams = async (req, res) => {
  const h = req.body.delai_annulation_h;
  if (h !== undefined && !(Number(h) >= 0)) throw httpError(422, "Délai d'annulation invalide.");
  for (const k of KEYS.filter((k) => req.body[k] !== undefined))
    await pool.query('INSERT INTO parametres (cle, valeur) VALUES ($1,$2) ON CONFLICT (cle) DO UPDATE SET valeur = EXCLUDED.valeur', [k, String(req.body[k])]);
  return exports.getParams(req, res);
};
exports.users = async (req, res) => {
  const v = [], where = [];
  if (req.query.q) { v.push(`%${req.query.q}%`); where.push(`(nom ILIKE $1 OR prenom ILIKE $1 OR email ILIKE $1)`); }
  res.json((await pool.query(`SELECT id, email, role, nom, prenom, telephone, actif FROM users ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY role, nom`, v)).rows);
};
exports.setActif = async (req, res) => {
  if (Number(req.params.id) === req.user.id) throw httpError(422, 'Vous ne pouvez pas modifier votre propre compte ici.');
  const r = await pool.query('UPDATE users SET actif = $1 WHERE id = $2', [!!req.body.actif, req.params.id]);
  if (!r.rowCount) throw httpError(404, 'Utilisateur introuvable.');
  res.json({ message: 'Compte mis à jour.' });
};
wrapExports(exports);
