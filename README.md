# Portail MERN — Séances 7, 8 et 9

Application React/Vite et API Express pour publier des articles. L'API utilise MongoDB Atlas quand `MONGO_URI` est configurée, et un jeu de données en mémoire pour la démonstration locale. Gemini est appelé uniquement depuis Express : la clé reste côté serveur.

## Fonctionnalités S8/S9

- React Router avec layout partagé et routes d'articles.
- Authentification JWT, état Redux Toolkit et persistance locale. La création et suppression d'articles sont protégées.
- Axios ajoute automatiquement le JWT aux requêtes authentifiées.
- Proxy Gemini Express : `POST /api/ai/draft` (JWT obligatoire) et `POST /api/ai/summarize` (réponse JSON structurée).
- Prompt de rédaction structuré (rôle, public, format, tâche et délimitation du sujet), avec choix de ton.
- Limite de 10 demandes de brouillon par minute et par adresse IP.
- URL d'API configurable, contrôle CORS par liste blanche, sonde `/api/health` et réécriture Vercel pour les routes React.

## Démarrage local

1. Installez Node.js, puis lancez `npm install` à la racine.
2. Copiez `.env.example` vers `.env`. Renseignez un `JWT_SECRET` local. `GEMINI_API_KEY` et `MONGO_URI` sont facultatifs pour la démonstration.
3. Lancez l'API dans un terminal avec `npm run server`.
4. Lancez l'interface dans un autre terminal avec `npm run dev`, puis ouvrez l'adresse affichée par Vite (par défaut `http://localhost:5173`).

Sans `GEMINI_API_KEY`, les fonctions IA renvoient des exemples de démonstration. Sans `MONGO_URI`, les articles restent en mémoire et sont perdus au redémarrage. Ne copiez jamais de secret dans une variable `VITE_*`.

## Déploiement

Les services cloud et leurs comptes doivent être créés dans les comptes personnels de l'étudiant. Les valeurs `<...>` ci-dessous sont des emplacements à remplacer par les URL et secrets fournis par ces services.

### 1. GitHub

Vérifiez que `.gitignore` contient `.env`, `node_modules/` et `dist/`. Avant tout push, exécutez `git status` et confirmez que `.env` n'est pas listé. Depuis le dossier du projet :

```sh
git init
git add .
git status
git commit -m "Projet MERN Seance 9"
git branch -M main
git remote add origin https://github.com/<utilisateur>/<depot>.git
git push -u origin main
```

Si `.env` a déjà été suivi par Git, retirez-le de l'index (`git rm --cached .env`) avant le commit et révoquez toute clé qui aurait été publiée.

### 2. MongoDB Atlas

Créez un cluster gratuit, un utilisateur de base de données et autorisez la connexion réseau du service Render. Récupérez l'URI Node.js et remplacez son mot de passe, par exemple : `mongodb+srv://<utilisateur>:<mot-de-passe>@<cluster>.mongodb.net/mern_blog`. Utilisez cette valeur uniquement comme `MONGO_URI` sur Render.

### 3. API sur Render

Créez un **Web Service** lié au dépôt GitHub, avec :

- Build command : `npm install`
- Start command : `node server/server.js`
- Variables d'environnement : `NODE_ENV=production`, `JWT_SECRET=<secret-aleatoire-long>`, `MONGO_URI=<uri-atlas>`, `GEMINI_API_KEY=<cle-google-ai-studio>`, `GEMINI_MODEL=gemini-3.5-flash-lite`, `CORS_ORIGINS=http://localhost:5173,https://<application>.vercel.app`

Render fournit le port via `PORT`; le serveur l'utilise automatiquement. Après le déploiement, vérifiez `https://<api>.onrender.com/api/health` : le statut doit être `OK`, et la base `connected` lorsque Atlas est configuré.

### 4. Interface sur Vercel

Importez le même dépôt dans Vercel. Sélectionnez Vite, avec `npm run build` comme commande de build et `dist` comme répertoire de sortie. Ajoutez `VITE_API_URL=https://<api>.onrender.com/api` dans les variables d'environnement Vercel, puis déployez. Ajoutez ensuite l'origine exacte Vercel à `CORS_ORIGINS` dans Render et redéployez l'API si nécessaire.

`vercel.json` réécrit les URL profondes vers `index.html`. Vérifiez l'accueil, la connexion, la liste d'articles, l'actualisation de `/nouveau` et l'URL de santé de l'API. Les deux URLs publiques doivent être notées ici après le vrai déploiement :

- Frontend Vercel : à compléter
- API Render : à compléter

## Vérifications fonctionnelles S9

- Sans JWT, `POST /api/ai/draft` répond `401`.
- Avec une session connectée, la génération remplit le formulaire; le texte peut être relu avant publication.
- La synthèse d'un article affiche trois points et le temps de lecture.
- `/api/health` répond en JSON et `/articles/:id` reste accessible après actualisation sur Vercel.
- La clé Gemini, `MONGO_URI` et `JWT_SECRET` ne figurent ni dans les fichiers `VITE_*`, ni dans GitHub.

