const notify = (db, userId, type, titre, message) =>
  db.query('INSERT INTO notifications (user_id, type, titre, message) VALUES ($1,$2,$3,$4)', [userId, type, titre, message]);
const notifyAdmins = (db, type, titre, message) =>
  db.query(`INSERT INTO notifications (user_id, type, titre, message) SELECT id, $1, $2, $3 FROM users WHERE role = 'ADMIN' AND actif`, [type, titre, message]);
module.exports = { notify, notifyAdmins };
