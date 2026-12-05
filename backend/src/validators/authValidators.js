const { body } = require('express-validator');

exports.registerRules = [
  body('nom').trim().notEmpty().withMessage('Le nom est requis.'),
  body('prenom').trim().notEmpty().withMessage('Le prénom est requis.'),
  body('email').isEmail().withMessage('Email invalide.').normalizeEmail(),
  body('telephone').optional({ values: 'falsy' }).matches(/^[0-9+\s().-]{8,20}$/).withMessage('Téléphone invalide.'),
  body('password').isLength({ min: 8 }).withMessage('Le mot de passe doit contenir au moins 8 caractères.'),
];
exports.loginRules = [
  body('email').isEmail().withMessage('Email invalide.'),
  body('password').notEmpty().withMessage('Le mot de passe est requis.'),
];
exports.forgotRules = [body('email').isEmail().withMessage('Email invalide.')];
