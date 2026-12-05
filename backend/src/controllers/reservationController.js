const pool = require('../config/database');
const { TZ, httpError, withTx, fmtDT, wrapExports } = require('../utils/helpers');
const { notify, notifyAdmins } = require('../services/notifications');

const RES_BASE = `SELECT r.id, r.eleve_id, r.moniteur_id, r.vehicule_id, r.date_debut, r.date_fin, r.statut,
  eu.prenom || ' ' || eu.nom AS eleve_nom, e.user_id AS eleve_user_id, mu.prenom || ' ' || mu.nom AS moniteur_nom, m.user_id AS moniteur_user_id,
  v.marque || ' ' || v.modele AS vehicule_nom, v.immatriculation, ev.note_globale, ev.commentaire AS eval_commentaire, (ev.id IS NOT NULL) AS evalue
  FROM reservations r JOIN eleves e ON e.id = r.eleve_id JOIN users eu ON eu.id = e.user_id
  JOIN moniteurs m ON m.id = r.moniteur_id JOIN users mu ON mu.id = m.user_id
  LEFT JOIN vehicules v ON v.id = r.vehicule_id LEFT JOIN evaluations ev ON ev.reservation_id = r.id`;
exports.RES_BASE = RES_BASE;

const scope = (user, where, v) => {
  if (user.role === 'ELEVE') { v.push(user.id); where.push(`e.user_id = $${v.length}`); }
  if (user.role === 'MONITEUR') { v.push(user.id); where.push(`m.user_id = $${v.length}`); }
};
const one = async (id) => (await pool.query(`${RES_BASE} WHERE r.id = $1`, [id])).rows[0];

// Créneaux d'1 h issus des disponibilités du moniteur, moins les séances déjà réservées et le passé.
const SLOT_SQL = `SELECT DISTINCT (s AT TIME ZONE $3) AS debut FROM disponibilites d
  CROSS JOIN LATERAL generate_series($2::date + d.heure_debut, $2::date + d.heure_fin - interval '1 hour', interval '1 hour') AS s
  WHERE d.moniteur_id = $1 AND d.jour_semaine = EXTRACT(ISODOW FROM $2::date)
  AND (s AT TIME ZONE $3) > NOW()
  AND NOT EXISTS (SELECT 1 FROM reservations r WHERE r.moniteur_id = $1 AND r.statut IN ('EN_ATTENTE','CONFIRMEE')
    AND tstzrange(r.date_debut, r.date_fin) && tstzrange(s AT TIME ZONE $3, (s AT TIME ZONE $3) + interval '1 hour'))
  ORDER BY debut`;

exports.slots = async (req, res) => {
  const { rows } = await pool.query(SLOT_SQL, [req.query.moniteur_id, req.query.date, TZ]);
  res.json(rows.map((r) => r.debut.toISOString()));
};

exports.list = async (req, res) => {
  const where = [], v = [], q = req.query;
  scope(req.user, where, v);
  const add = (sql, val) => { v.push(val); where.push(sql.replace('?', `$${v.length}`)); };
  const day = `(r.date_debut AT TIME ZONE '${TZ}')::date`;
  if (q.statut) add('r.statut = ?', q.statut);
  if (q.moniteur_id) add('r.moniteur_id = ?', q.moniteur_id);
  if (q.eleve_id) add('r.eleve_id = ?', q.eleve_id);
  if (q.date) add(`${day} = ?::date`, q.date);
  if (q.from) add(`${day} >= ?::date`, q.from);
  if (q.to) add(`${day} <= ?::date`, q.to);
  const { rows } = await pool.query(`${RES_BASE} ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY r.date_debut ${q.order === 'desc' ? 'DESC' : 'ASC'}`, v);
  res.json(rows);
};

exports.getOne = async (req, res) => {
  const where = ['r.id = $1'], v = [req.params.id];
  scope(req.user, where, v);
  const { rows } = await pool.query(`${RES_BASE} WHERE ${where.join(' AND ')}`, v);
  if (!rows[0]) throw httpError(404, 'Réservation introuvable.');
  res.json(rows[0]);
};

exports.create = async (req, res) => {
  const { moniteur_id, date_debut, vehicule_id } = req.body;
  const id = await withTx(async (c) => {
    let eleve;
    if (req.user.role === 'ELEVE') eleve = (await c.query('SELECT id, user_id FROM eleves WHERE user_id = $1', [req.user.id])).rows[0];
    else eleve = (await c.query('SELECT id, user_id FROM eleves WHERE id = $1', [req.body.eleve_id])).rows[0];
    if (!eleve) throw httpError(422, 'Élève invalide.');
    const mo = (await c.query('SELECT m.id, m.user_id FROM moniteurs m JOIN users u ON u.id = m.user_id WHERE m.id = $1 AND u.actif', [moniteur_id])).rows[0];
    if (!mo) throw httpError(422, 'Moniteur invalide.');
    const day = (await c.query(`SELECT to_char($1::timestamptz AT TIME ZONE $2, 'YYYY-MM-DD') AS d`, [date_debut, TZ])).rows[0].d;
    const slots = await c.query(SLOT_SQL, [moniteur_id, day, TZ]);
    if (!slots.rows.some((s) => s.debut.getTime() === new Date(date_debut).getTime())) throw httpError(409, "Ce créneau n'est plus disponible.");
    let veh = vehicule_id || null;
    if (!veh) {
      const f = await c.query(`SELECT id FROM vehicules v WHERE disponible AND etat <> 'EN_PANNE' AND NOT EXISTS (
        SELECT 1 FROM reservations r WHERE r.vehicule_id = v.id AND r.statut IN ('EN_ATTENTE','CONFIRMEE')
        AND tstzrange(r.date_debut, r.date_fin) && tstzrange($1::timestamptz, $1::timestamptz + interval '1 hour')) LIMIT 1`, [date_debut]);
      veh = f.rows[0] ? f.rows[0].id : null;
    }
    const ins = await c.query(`INSERT INTO reservations (eleve_id, moniteur_id, vehicule_id, date_debut, date_fin)
      VALUES ($1, $2, $3, $4::timestamptz, $4::timestamptz + interval '1 hour') RETURNING id`, [eleve.id, moniteur_id, veh, date_debut]);
    const when = fmtDT(date_debut);
    await notify(c, eleve.user_id, 'RESERVATION', 'Réservation enregistrée', `Votre séance du ${when} est en attente de confirmation.`);
    await notify(c, mo.user_id, 'RESERVATION', 'Nouvelle réservation', `Nouvelle séance prévue le ${when}.`);
    await notifyAdmins(c, 'RESERVATION', 'Réservation à confirmer', `Séance du ${when} en attente.`);
    return ins.rows[0].id;
  });
  res.status(201).json(await one(id));
};

async function change(req, id, patch) {
  await withTx(async (c) => {
    const r = (await c.query(`${RES_BASE} WHERE r.id = $1 FOR UPDATE OF r`, [id])).rows[0];
    if (!r) throw httpError(404, 'Réservation introuvable.');
    const role = req.user.role;
    if ((role === 'ELEVE' && r.eleve_user_id !== req.user.id) || (role === 'MONITEUR' && r.moniteur_user_id !== req.user.id)) throw httpError(403, 'Accès refusé.');
    const sets = [], v = [];
    const set = (col, val) => { v.push(val); sets.push(`${col} = $${v.length}`); };
    let event = null;
    if (patch.statut) {
      if (role === 'ELEVE' && patch.statut !== 'ANNULEE') throw httpError(403, 'Action non autorisée.');
      if (role === 'MONITEUR' && !['CONFIRMEE', 'TERMINEE', 'ANNULEE'].includes(patch.statut)) throw httpError(403, 'Action non autorisée.');
    }
    if (patch.statut && patch.statut !== r.statut) {
      if (['TERMINEE', 'ANNULEE'].includes(r.statut)) throw httpError(409, 'Cette réservation est déjà clôturée.');
      if (patch.statut === 'ANNULEE' && role === 'ELEVE') {
        const p = await c.query(`SELECT valeur FROM parametres WHERE cle = 'delai_annulation_h'`);
        const h = Number((p.rows[0] && p.rows[0].valeur) || 24);
        if (new Date(r.date_debut) - Date.now() < h * 3600000) throw httpError(422, `Annulation impossible moins de ${h} h avant la séance.`);
      }
      set('statut', patch.statut); event = patch.statut;
    }
    if (role === 'ADMIN') {
      if (patch.date_debut) { set('date_debut', patch.date_debut); v.push(patch.date_debut); sets.push(`date_fin = $${v.length}::timestamptz + interval '1 hour'`); event = event || 'MODIF'; }
      if (patch.moniteur_id) set('moniteur_id', patch.moniteur_id);
      if (patch.vehicule_id !== undefined) set('vehicule_id', patch.vehicule_id || null);
    }
    if (!sets.length) throw httpError(422, 'Aucune modification applicable.');
    v.push(id);
    await c.query(`UPDATE reservations SET ${sets.join(', ')} WHERE id = $${v.length}`, v);
    const when = fmtDT(patch.date_debut || r.date_debut);
    const msgs = {
      CONFIRMEE: ['Réservation confirmée', `Votre séance du ${when} est confirmée.`],
      ANNULEE: ['Réservation annulée', `La séance du ${fmtDT(r.date_debut)} a été annulée.`],
      MODIF: ['Horaire modifié', `Votre séance a été déplacée au ${when}.`],
      TERMINEE: ['Séance terminée', `Votre séance du ${fmtDT(r.date_debut)} est terminée.`],
    };
    if (event && msgs[event]) {
      if (r.eleve_user_id !== req.user.id) await notify(c, r.eleve_user_id, 'RESERVATION', ...msgs[event]);
      if (r.moniteur_user_id !== req.user.id) await notify(c, r.moniteur_user_id, 'RESERVATION', ...msgs[event]);
    }
  });
  return one(id);
}
exports.update = async (req, res) => res.json(await change(req, req.params.id, req.body));
exports.cancel = async (req, res) => res.json(await change(req, req.params.id, { statut: 'ANNULEE' }));
wrapExports(exports);
