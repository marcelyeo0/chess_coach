# Décisions techniques

Une ligne par décision prise en l'absence de consigne explicite.

- Un seul `package.json` à la racine pour le front et `server/` (plus simple qu'un monorepo à workspaces).
- TypeScript épinglé en 6.0 : typescript-eslint ne prend pas encore en charge TypeScript 7.
- Serveur en Hono (+ `@hono/node-server`) plutôt qu'Express : léger, typé, testable sans ouvrir de port (`app.request`).
- `tsx watch` pour lancer le serveur en développement, sans étape de compilation.
- `.env` chargé avec `process.loadEnvFile` (Node ≥ 20.12) plutôt que le paquet dotenv.
- En dev, Vite redirige `/api` vers le serveur (port 8787 par défaut) : une seule origine côté navigateur.
- Vitest tourne en environnement `node` par défaut ; les tests de composants passent en `jsdom` via un commentaire en tête de fichier.
- Les prix des modèles sont en USD ; la conversion en euros utilise `USD_TO_EUR` (0,92 par défaut, réglable dans `.env`).
- Fins de ligne LF imposées par `.gitattributes` (Windows convertissait en CRLF).
- Moteur : build « lite single-threaded » de Stockfish 19 (≈ 1,7 Mo), sans en-têtes COOP/COEP ; copié dans `public/engine/` à l'installation.
- Stockfish 19 Lite accepte `UCI_Elo` de 1320 à 3190 (vérifié avec la commande `uci`) : les bots sous 1320 utilisent `Skill Level`.
- Couleur des cases : a1 foncée (la maquette inversait les couleurs claires et foncées).
