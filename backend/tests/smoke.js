// Test de bout en bout des API. Prérequis : serveur lancé + schema.sql + seed.sql chargés.
// Usage : npm run test:api   (variable API_URL pour changer l'adresse)
const BASE = process.env.API_URL || 'http://localhost:4000/api';
let ok = 0, ko = 0;
const call = async (method, path, token, body) => {
  const r = await fetch(BASE + path, { method, headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) }, body: body && JSON.stringify(body) });
  return { status: r.status, data: await r.json().catch(() => null) };
};
const check = (name, cond, extra = '') => { cond ? ok++ : ko++; console.log(`${cond ? '  OK ' : ' FAIL'} ${name}${cond ? '' : '  -> ' + extra}`); };
const login = async (email) => (await call('POST', '/auth/login', null, { email, password: 'Password123!' })).data.token;

(async () => {
  const [adm, mon, el1, el2] = await Promise.all(['admin', 'moniteur1', 'eleve1', 'eleve2'].map((n) => login(`${n}@autoecole.tn`)));
  check('login des 3 rôles', adm && mon && el1 && el2);
  check('mauvais mot de passe refusé', (await call('POST', '/auth/login', null, { email: 'admin@autoecole.tn', password: 'xxxxxxxx' })).status === 401);
  check('sans token : 401', (await call('GET', '/eleves')).status === 401);

  // Permissions par rôle
  check('élève ne peut pas lister les élèves', (await call('GET', '/eleves', el1)).status === 403);
  check('élève ne peut pas voir les véhicules', (await call('GET', '/vehicules', el1)).status === 403);
  check('élève ne peut pas voir les paiements stats', (await call('GET', '/paiements/stats', el1)).status === 403);
  check('moniteur ne peut pas créer un élève', (await call('POST', '/eleves', mon, {})).status === 403);
  check('moniteur ne peut pas lire les paramètres', (await call('GET', '/parametres', mon)).status === 403);

  // Dashboards
  const d1 = await call('GET', '/dashboard', el1), d2 = await call('GET', '/dashboard', mon), d3 = await call('GET', '/dashboard', adm);
  check('dashboard élève', d1.data?.eleve?.seances_effectuees === 2 && d1.data.eleve.progression > 0, JSON.stringify(d1.data)?.slice(0, 120));
  check('dashboard moniteur', d2.data?.nb_eleves === 2, JSON.stringify(d2.data)?.slice(0, 120));
  check('dashboard admin', d3.data?.total_eleves === 3 && d3.data.activite?.length === 7, JSON.stringify(d3.data)?.slice(0, 120));

  // Réservation : créneau libre, conflit, annulation
  const mos = (await call('GET', '/moniteurs', el1)).data;
  check('un élève ne voit pas les emails des moniteurs', mos.length === 2 && !('email' in mos[0]));
  const m1 = mos.find((m) => m.prenom === 'Nabil').id;
  let day, slots = [];
  for (let i = 5; i < 14 && !slots.length; i++) {
    const d = new Date(Date.now() + i * 864e5); day = d.toISOString().slice(0, 10);
    slots = (await call('GET', `/reservations/slots?moniteur_id=${m1}&date=${day}`, el1)).data || [];
  }
  check('créneaux disponibles trouvés', slots.length >= 2, day);
  const r = await call('POST', '/reservations', el1, { moniteur_id: m1, date_debut: slots[0] });
  check('réservation créée (EN_ATTENTE)', r.status === 201 && r.data.statut === 'EN_ATTENTE', JSON.stringify(r.data));
  const dup = await call('POST', '/reservations', el2, { moniteur_id: m1, date_debut: slots[0] });
  check('double réservation refusée (409)', dup.status === 409, dup.status);
  const after = (await call('GET', `/reservations/slots?moniteur_id=${m1}&date=${day}`, el1)).data;
  check('créneau retiré de la liste', !after.includes(slots[0]));
  check("élève ne voit pas la réservation d'un autre", (await call('GET', `/reservations/${r.data.id}`, el2)).status === 404);
  check('admin confirme', (await call('PUT', `/reservations/${r.data.id}`, adm, { statut: 'CONFIRMEE' })).data?.statut === 'CONFIRMEE');
  check('élève ne peut pas se confirmer lui-même', (await call('PUT', `/reservations/${r.data.id}`, el1, { statut: 'CONFIRMEE' })).status === 403);
  await call('PUT', '/parametres', adm, { delai_annulation_h: 100000 });
  const late = await call('DELETE', `/reservations/${r.data.id}`, el1);
  check("annulation refusée dans le délai (422)", late.status === 422, late.status);
  await call('PUT', '/parametres', adm, { delai_annulation_h: 1 });
  check('annulation acceptée hors délai', (await call('DELETE', `/reservations/${r.data.id}`, el1)).data?.statut === 'ANNULEE');

  // Évaluation
  const past = (await call('GET', '/reservations?statut=CONFIRMEE', mon)).data[0];
  const ev = await call('POST', '/evaluations', mon, { reservation_id: past.id, note_globale: 4, commentaire: 'Très bien', competences: [{ competence_id: 3, niveau: 3 }] });
  check('évaluation enregistrée', ev.status === 201, JSON.stringify(ev.data));
  check('évaluation en double refusée', (await call('POST', '/evaluations', mon, { reservation_id: past.id, note_globale: 4, competences: [{ competence_id: 3, niveau: 3 }] })).status === 409);
  const liv = (await call('GET', '/livret/me', el1)).data;
  check('livret mis à jour (7 compétences)', liv.length === 7 && liv.find((c) => c.competence_id === 3).niveau === 3);

  // Admin : création, désactivation
  const mail = `test${Date.now()}@autoecole.tn`;
  const ne = await call('POST', '/eleves', adm, { nom: 'Test', prenom: 'Eleve', email: mail, password: 'Password123!' });
  check('admin crée un élève', ne.status === 201, JSON.stringify(ne.data));
  check('le nouvel élève peut se connecter', !!(await login(mail)));
  await call('DELETE', `/eleves/${ne.data.id}`, adm);
  check('compte désactivé : connexion refusée', (await call('POST', '/auth/login', null, { email: mail, password: 'Password123!' })).status === 403);

  // Véhicules, incidents, paiements, notifications
  const veh = (await call('GET', '/vehicules', mon)).data;
  const inc = await call('POST', '/incidents', mon, { vehicule_id: veh[0].id, type: 'Rayure', description: 'Rayure sur la porte' });
  check('moniteur signale un incident', inc.status === 201);
  check('admin change le statut', (await call('PUT', `/incidents/${inc.data.id}`, adm, { statut: 'RESOLU' })).data?.statut === 'RESOLU');
  const st = (await call('GET', '/paiements/stats', adm)).data;
  check('statistiques financières', st.encaisse === 600 && st.en_attente === 150, JSON.stringify(st));
  const nt = (await call('GET', '/notifications', el1)).data;
  check('notifications élève', nt.length >= 3);
  console.log(`\n${ok} réussis, ${ko} échoués`);
  process.exit(ko ? 1 : 0);
})();
