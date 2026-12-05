const pool = require('../config/database');
const { wrapExports } = require('../utils/helpers');

exports.list = async (req, res) => res.json((await pool.query(
  'SELECT id, type, titre, message, lue, created_at FROM notifications WHERE user_id = $1 ORDER BY created_at DESC, id DESC LIMIT 100', [req.user.id])).rows);
exports.read = async (req, res) => {
  await pool.query('UPDATE notifications SET lue = TRUE WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
  res.json({ message: 'OK' });
};
exports.readAll = async (req, res) => {
  await pool.query('UPDATE notifications SET lue = TRUE WHERE user_id = $1', [req.user.id]);
  res.json({ message: 'Toutes les notifications sont lues.' });
};
wrapExports(exports);
