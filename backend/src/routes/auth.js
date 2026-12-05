const router = require('express').Router();
const c = require('../controllers/authController');
const v = require('../validators/authValidators');
const { validate } = require('../middleware/errorHandler');
const { authenticate } = require('../middleware/auth');

router.post('/register', v.registerRules, validate, c.register);
router.post('/login', v.loginRules, validate, c.login);
router.get('/me', authenticate, c.me);
router.put('/me', authenticate, c.updateMe);
router.post('/forgot-password', v.forgotRules, validate, c.forgotPassword);

module.exports = router;
