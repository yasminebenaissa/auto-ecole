# AutoEcole Pro

Application mobile de gestion d'auto-école : **Expo SDK 58 / React Native / TypeScript** + API **Node.js / Express** + **PostgreSQL**.
Trois espaces : Élève, Moniteur, Administrateur (droits contrôlés côté serveur).

## Comptes de démonstration (mot de passe : `Password123!`)
| Rôle | Email |
|---|---|
| Administrateur | admin@autoecole.tn |
| Moniteur | moniteur1@autoecole.tn · moniteur2@autoecole.tn |
| Élève | eleve1@autoecole.tn · eleve2@autoecole.tn · eleve3@autoecole.tn |

## 1. Base de données et backend (PowerShell)
Prérequis : Node.js 20+, PostgreSQL 14+ (service démarré).
```powershell
$env:PGCLIENTENCODING = "UTF8"        # évite les accents cassés dans seed.sql
psql -U postgres -c "DROP DATABASE IF EXISTS autoecole_db;"
psql -U postgres -c "CREATE DATABASE autoecole_db;"
psql -U postgres -d autoecole_db -f backend/database/schema.sql
psql -U postgres -d autoecole_db -f backend/database/seed.sql   # une seule fois

cd backend
npm install
copy .env.example .env      # puis renseigner DATABASE_URL et JWT_SECRET
npm run dev                 # http://localhost:4000/api/health
npm run test:api            # 31 tests de bout en bout (serveur lancé, base seedée)
```
Générer un `JWT_SECRET` : `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`
Changer de port : `PORT=5000` dans `backend/.env`, puis adapter l'URL côté mobile.

## 2. Application mobile
```powershell
cd mobile
npm install
copy .env.example .env      # EXPO_PUBLIC_API_URL=http://IP_DU_PC:4000/api  (ipconfig → Adresse IPv4)
npx expo start              # scanner le QR code avec Expo Go
```
Émulateur Android : `http://10.0.2.2:4000/api`. Téléphone physique : même Wi-Fi que le PC et port 4000 autorisé dans le pare-feu Windows.

## Règles métier
- Inscription publique = toujours le rôle ÉLÈVE. Moniteurs et admins sont créés par un administrateur.
- Séances d'1 h, créneaux calculés depuis les disponibilités du moniteur. Un véhicule libre est affecté automatiquement.
- Double réservation impossible (contraintes d'exclusion PostgreSQL sur moniteur, véhicule et élève).
- Un élève ne peut annuler que si la séance est à plus de N heures (24 par défaut, réglable dans Paramètres).
- Une évaluation passe la séance en « Terminée » et met à jour le livret et la progression.

## Structure
- `backend/src` : controllers, routes, middleware (JWT, rôles, erreurs), validators · `backend/database` : schema.sql, seed.sql · `backend/tests/smoke.js`
- `mobile/src` : screens (auth, eleve, moniteur, admin, common), components, navigation (un navigateur par rôle), services (Axios), store (Redux Toolkit), hooks, constants (design system)

## Limites connues
- « Mot de passe oublié » : la demande est acceptée mais aucun email n'est envoyé (service SMTP à brancher).
- Les photos (profil, incidents) sont stockées en base sous forme de data-URI : à remplacer par un stockage de fichiers pour la production.
- Pas de notifications push : les notifications sont consultables dans l'application.
