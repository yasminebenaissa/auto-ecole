const router = require('express').Router();
const { authenticate, requireRole: R } = require('../middleware/auth');
const { validate } = require('../middleware/errorHandler');
const v = require('../validators/rules');
const el = require('../controllers/eleveController');
const mo = require('../controllers/moniteurController');
const rs = require('../controllers/reservationController');
const dsp = require('../controllers/disponibiliteController');
const ve = require('../controllers/vehiculeController');
const inc = require('../controllers/incidentController');
const ev = require('../controllers/evaluationController');
const nt = require('../controllers/notificationController');
const pa = require('../controllers/paiementController');
const ad = require('../controllers/adminController');
const dash = require('../controllers/dashboardController');
const [A, M, E] = ['ADMIN', 'MONITEUR', 'ELEVE'];

router.use(authenticate);
router.get('/dashboard', dash.get);
router.get('/competences', ev.competences);

router.get('/eleves/me', R(E), el.me);
router.get('/eleves', R(A, M), el.list);
router.get('/eleves/:id', R(A, M), el.getOne);
router.post('/eleves', R(A), v.user, validate, el.create);
router.put('/eleves/:id', R(A), el.update);
router.delete('/eleves/:id', R(A), el.remove);

router.get('/moniteurs/me', R(M), mo.me);
router.get('/moniteurs', mo.list);
router.get('/moniteurs/:id', R(A), mo.getOne);
router.post('/moniteurs', R(A), v.user, validate, mo.create);
router.put('/moniteurs/:id', R(A), mo.update);
router.post('/moniteurs/:id/eleves', R(A), mo.assign);
router.delete('/moniteurs/:id', R(A), mo.remove);

router.get('/reservations/slots', v.slots, validate, rs.slots);
router.get('/reservations', rs.list);
router.get('/reservations/:id', rs.getOne);
router.post('/reservations', R(E, A), v.reservation, validate, rs.create);
router.put('/reservations/:id', v.reservationUpdate, validate, rs.update);
router.delete('/reservations/:id', rs.cancel);

router.get('/disponibilites', dsp.get);
router.put('/disponibilites', R(M, A), dsp.replace);

router.get('/vehicules', R(A, M), ve.list);
router.get('/vehicules/:id', R(A, M), ve.getOne);
router.post('/vehicules', R(A), v.vehicule, validate, ve.create);
router.put('/vehicules/:id', R(A), ve.update);
router.delete('/vehicules/:id', R(A), ve.remove);

router.get('/incidents', R(A, M), inc.list);
router.post('/incidents', R(M), v.incident, validate, inc.create);
router.put('/incidents/:id', R(A), inc.update);

router.post('/evaluations', R(M), v.evaluation, validate, ev.create);
router.get('/livret/me', R(E), ev.livretMe);
router.get('/livret/:eleveId', R(A, M), ev.livretOf);

router.get('/notifications', nt.list);
router.put('/notifications/read-all', nt.readAll);
router.put('/notifications/:id/read', nt.read);

router.get('/paiements/stats', R(A), pa.stats);
router.get('/paiements', R(A, E), pa.list);
router.post('/paiements', R(A), v.paiement, validate, pa.create);
router.put('/paiements/:id', R(A), pa.update);

router.get('/parametres', R(A), ad.getParams);
router.put('/parametres', R(A), ad.setParams);
router.get('/users', R(A), ad.users);
router.put('/users/:id/actif', R(A), ad.setActif);

module.exports = router;
