const jwt = require('jsonwebtoken');
const pool = require('../config/database');

// Vérifie le JWT puis recharge l'utilisateur en base : un compte désactivé perd l'accès immédiatement.
async function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Authentification requise.' });
  try {
    const { id } = jwt.verify(token, process.env.JWT_SECRET);
    const { rows } = await pool.query(
      'SELECT id, email, role, nom, prenom, telephone, photo_url, created_at, actif FROM users WHERE id = $1', [id]);
    if (!rows[0] || !rows[0].actif) return res.status(401).json({ message: 'Compte introuvable ou désactivé.' });
    req.user = rows[0];
    next();
  } catch {
    res.status(401).json({ message: 'Session expirée ou invalide.' });
  }
}

const requireRole = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : res.status(403).json({ message: 'Accès refusé pour votre rôle.' });

module.exports = { authenticate, requireRole };
