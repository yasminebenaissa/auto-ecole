const { validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();
  res.status(422).json({ message: 'Données invalides.', errors: errors.array().map(e => ({ champ: e.path, message: e.msg })) });
};

const notFound = (req, res) => res.status(404).json({ message: 'Route introuvable.' });

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  console.error(err);
  if (err.code === '23P01') return res.status(409).json({ message: 'Ce créneau est déjà réservé.' }); // violation d'exclusion
  if (err.code === '23503') return res.status(409).json({ message: 'Élément lié à d\'autres données : opération impossible.' });
  if (['22P02', '22007', '22008'].includes(err.code)) return res.status(400).json({ message: 'Valeur invalide.' });
  if (err.code === '23514') return res.status(422).json({ message: 'Valeur non autorisée.' });
  if (err.code === '23505') return res.status(409).json({ message: 'Cette valeur existe déjà.' });
  res.status(err.status || 500).json({ message: err.status ? err.message : 'Erreur interne du serveur.' });
};

module.exports = { validate, notFound, errorHandler };
