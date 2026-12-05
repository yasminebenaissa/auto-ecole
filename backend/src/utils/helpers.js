const pool = require('../config/database');

const TZ = /^[A-Za-z_\/+-]+$/.test(process.env.APP_TZ || '') ? process.env.APP_TZ : 'Africa/Tunis';
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const wrapExports = (ex) => { for (const k of Object.keys(ex)) if (typeof ex[k] === 'function') ex[k] = wrap(ex[k]); return ex; };
const httpError = (status, message) => Object.assign(new Error(message), { status });

async function withTx(fn) {
  const c = await pool.connect();
  try { await c.query('BEGIN'); const r = await fn(c); await c.query('COMMIT'); return r; }
  catch (e) { await c.query('ROLLBACK'); throw e; }
  finally { c.release(); }
}

// Construit un UPDATE à partir d'une liste blanche de colonnes ('' devient NULL).
function updateQuery(table, id, body, allowed) {
  const keys = allowed.filter((k) => body[k] !== undefined);
  if (!keys.length) return null;
  const sets = keys.map((k, i) => `${k} = $${i + 1}`).join(', ');
  return { text: `UPDATE ${table} SET ${sets} WHERE id = $${keys.length + 1}`, values: [...keys.map((k) => (body[k] === '' ? null : body[k])), id] };
}

const fmtDT = (d) => new Date(d).toLocaleString('fr-FR', { timeZone: TZ, dateStyle: 'medium', timeStyle: 'short' });

async function moniteurIdOf(userId) {
  const { rows } = await pool.query('SELECT id FROM moniteurs WHERE user_id = $1', [userId]);
  return rows[0] && rows[0].id;
}
async function moniteurCanSee(userId, eleveId) {
  const { rowCount } = await pool.query(
    `SELECT 1 FROM moniteurs m WHERE m.user_id = $1 AND (
       EXISTS (SELECT 1 FROM eleves e WHERE e.id = $2 AND e.moniteur_id = m.id) OR
       EXISTS (SELECT 1 FROM reservations r WHERE r.eleve_id = $2 AND r.moniteur_id = m.id))`, [userId, eleveId]);
  return rowCount > 0;
}

module.exports = { TZ, wrap, wrapExports, httpError, withTx, updateQuery, fmtDT, moniteurIdOf, moniteurCanSee };
