const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/database');

const signToken = (user) =>
  jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const publicUser = ({ id, email, role, nom, prenom, telephone, photo_url, created_at }) =>
  ({ id, email, role, nom, prenom, telephone, photo_url, created_at });

// Inscription publique : le rôle est TOUJOURS ELEVE, quel que soit le corps de la requête.
exports.register = async (req, res, next) => {
  const { nom, prenom, email, telephone, password } = req.body;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const hash = await bcrypt.hash(password, 12);
    const { rows } = await client.query(
      `INSERT INTO users (email, password_hash, role, nom, prenom, telephone)
       VALUES (LOWER($1), $2, 'ELEVE', $3, $4, $5) RETURNING *`, [email, hash, nom, prenom, telephone || null]);
    await client.query('INSERT INTO eleves (user_id) VALUES ($1)', [rows[0].id]);
    await client.query('COMMIT');
    res.status(201).json({ token: signToken(rows[0]), user: publicUser(rows[0]) });
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.code === '23505') return res.status(409).json({ message: 'Cet email est déjà utilisé.' });
    next(err);
  } finally {
    client.release();
  }
};

exports.login = async (req, res, next) => {
  try {
    const { rows } = await pool.query('SELECT * FROM users WHERE email = LOWER($1)', [req.body.email]);
    const user = rows[0];
    const valid = user && (await bcrypt.compare(req.body.password, user.password_hash));
    if (!valid) return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
    if (!user.actif) return res.status(403).json({ message: 'Ce compte est désactivé.' });
    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (err) { next(err); }
};

exports.me = (req, res) => res.json({ user: publicUser(req.user) });

// Réponse volontairement identique que l'email existe ou non (évite l'énumération de comptes).
// L'envoi réel de l'email nécessite un service SMTP : non configuré à ce stade.
exports.forgotPassword = (req, res) =>
  res.json({ message: 'Si un compte existe pour cet email, les instructions de réinitialisation seront envoyées.' });

exports.updateMe = async (req, res, next) => {
  try {
    const { photo_url } = req.body;
    if (photo_url && photo_url.length > 900000) return res.status(413).json({ message: 'Photo trop volumineuse.' });
    const q = require('../utils/helpers').updateQuery('users', req.user.id, req.body, ['nom', 'prenom', 'telephone', 'photo_url']);
    if (q) await pool.query(q.text, q.values);
    const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [req.user.id]);
    res.json({ user: publicUser(rows[0]) });
  } catch (err) { next(err); }
};
