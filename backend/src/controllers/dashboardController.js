const pool = require('../config/database');
const { TZ, moniteurIdOf, wrapExports } = require('../utils/helpers');
const { RES_BASE } = require('./reservationController');
const { ELEVE_BASE } = require('./eleveController');

const q = (sql, v) => pool.query(sql, v).then((r) => r.rows);
const today = `(NOW() AT TIME ZONE '${TZ}')::date`;
const day = `(r.date_debut AT TIME ZONE '${TZ}')::date`;
const lastNotifs = (uid) => q('SELECT id, type, titre, message, lue, created_at FROM notifications WHERE user_id = $1 ORDER BY created_at DESC, id DESC LIMIT 3', [uid]);

exports.get = async (req, res) => {
  const { role, id } = req.user;
  if (role === 'ADMIN') {
    const [[c], activite, par_statut, notifications] = await Promise.all([
      q(`SELECT (SELECT COUNT(*) FROM eleves e JOIN users u ON u.id = e.user_id WHERE u.actif)::int AS total_eleves,
        (SELECT COUNT(*) FROM moniteurs m JOIN users u ON u.id = m.user_id WHERE u.actif)::int AS total_moniteurs,
        (SELECT COUNT(*) FROM vehicules)::int AS total_vehicules,
        (SELECT COUNT(*) FROM reservations r WHERE ${day} = ${today} AND statut <> 'ANNULEE')::int AS reservations_jour,
        (SELECT COUNT(*) FROM reservations WHERE statut = 'EN_ATTENTE')::int AS reservations_attente,
        (SELECT COALESCE(SUM(montant), 0) FROM paiements WHERE statut = 'PAYE')::float AS encaisse`),
      q(`SELECT to_char(d, 'DD/MM') AS label, COUNT(r.id)::int AS value FROM generate_series(${today} - 6, ${today}, interval '1 day') d
        LEFT JOIN reservations r ON ${day} = d::date AND r.statut <> 'ANNULEE' GROUP BY d ORDER BY d`),
      q('SELECT statut AS label, COUNT(*)::int AS value FROM reservations GROUP BY statut'),
      lastNotifs(id)]);
    return res.json({ ...c, activite, par_statut, notifications });
  }
  if (role === 'MONITEUR') {
    const mid = await moniteurIdOf(id);
    const [[s], seances_jour, prochaine, notifications] = await Promise.all([
      q(`SELECT (SELECT COUNT(*) FROM eleves WHERE moniteur_id = $1)::int AS nb_eleves,
        (SELECT COUNT(*) FROM reservations WHERE moniteur_id = $1 AND statut = 'TERMINEE')::int AS terminees,
        (SELECT COUNT(*) FROM reservations WHERE moniteur_id = $1 AND statut IN ('EN_ATTENTE','CONFIRMEE') AND date_fin > NOW())::int AS a_venir,
        (SELECT ROUND(AVG(note_globale), 1) FROM evaluations WHERE moniteur_id = $1)::float AS note_moyenne`, [mid]),
      q(`${RES_BASE} WHERE r.moniteur_id = $1 AND ${day} = ${today} AND r.statut <> 'ANNULEE' ORDER BY r.date_debut`, [mid]),
      q(`${RES_BASE} WHERE r.moniteur_id = $1 AND r.statut IN ('EN_ATTENTE','CONFIRMEE') AND r.date_fin > NOW() ORDER BY r.date_debut LIMIT 1`, [mid]),
      lastNotifs(id)]);
    return res.json({ ...s, seances_jour, prochaine: prochaine[0] || null, notifications });
  }
  const [eleve] = await q(`${ELEVE_BASE} WHERE e.user_id = $1`, [id]);
  const [prochaine, notifications] = await Promise.all([
    q(`${RES_BASE} WHERE r.eleve_id = $1 AND r.statut IN ('EN_ATTENTE','CONFIRMEE') AND r.date_fin > NOW() ORDER BY r.date_debut LIMIT 1`, [eleve.id]),
    lastNotifs(id)]);
  res.json({ eleve, prochaine: prochaine[0] || null, notifications });
};
wrapExports(exports);
