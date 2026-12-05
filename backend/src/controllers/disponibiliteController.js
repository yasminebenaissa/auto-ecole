const pool = require('../config/database');
const { httpError, withTx, moniteurIdOf, wrapExports } = require('../utils/helpers');

const target = async (req, src) => (req.user.role === 'MONITEUR' ? moniteurIdOf(req.user.id) : src.moniteur_id);

exports.get = async (req, res) => {
  const mid = await target(req, req.query);
  if (!mid) throw httpError(422, 'moniteur_id requis.');
  const { rows } = await pool.query(`SELECT id, jour_semaine, to_char(heure_debut,'HH24:MI') AS heure_debut, to_char(heure_fin,'HH24:MI') AS heure_fin
    FROM disponibilites WHERE moniteur_id = $1 ORDER BY jour_semaine, heure_debut`, [mid]);
  res.json(rows);
};

exports.replace = async (req, res) => {
  const mid = await target(req, req.body);
  if (!mid) throw httpError(422, 'moniteur_id requis.');
  const items = Array.isArray(req.body.items) ? req.body.items : [];
  const hhmm = /^([01]\d|2[0-3]):[0-5]\d$/;
  for (const i of items) {
    if (!(i.jour_semaine >= 1 && i.jour_semaine <= 7) || !hhmm.test(i.heure_debut) || !hhmm.test(i.heure_fin) || i.heure_fin <= i.heure_debut)
      throw httpError(422, 'Plage de disponibilité invalide.');
  }
  await withTx(async (c) => {
    await c.query('DELETE FROM disponibilites WHERE moniteur_id = $1', [mid]);
    for (const i of items) await c.query('INSERT INTO disponibilites (moniteur_id, jour_semaine, heure_debut, heure_fin) VALUES ($1,$2,$3,$4)', [mid, i.jour_semaine, i.heure_debut, i.heure_fin]);
  });
  res.json({ message: 'Disponibilités enregistrées.' });
};
wrapExports(exports);
