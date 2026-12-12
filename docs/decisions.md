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
- Identifiant de partie généré côté navigateur (`crypto.randomUUID`), copie locale dans localStorage, puis envoi au serveur.
- Les pendules démarrent à l'ouverture de la partie, pour le camp au trait.
- `/play` et `/test` sans identifiant rouvrent la dernière partie non terminée de ce mode, sinon renvoient vers `/new`.
- Deux instances de Stockfish par partie : une pour le bot, une pour l'analyse (barre d'évaluation, coach, nulle).
- Classement contre les bots : Elo classique, départ 1200, K = 32, calculé à partir des parties terminées.
- Précision en direct : mêmes formules que la revue, sur les évaluations déjà calculées.
- Noms d'ouvertures : famille traduite en français pour les ouvertures courantes, variante laissée en anglais (dataset Lichess).
- Dossier `shared/` : code commun au front et au serveur (réglages, schémas zod).
- Le mois de la carte de consommation commence le 1er à 00:00 UTC.
- Modèle par défaut : `claude-opus-5-5`, effort `low` ; modifiable dans Paramètres (Haiku 5.5 coûte environ 40 fois moins cher).
- Appels Anthropic via l'endpoint bêta avec le repli serveur en cas de refus (`fallbacks: "default"`) sur les modèles qui l'acceptent ; le coût est calculé avec le modèle qui a réellement répondu.
- Estimation avant historique : tailles de prompt typiques (coach 1 500 / 900 tokens, revue 3 500 / 3 000) et 30 appels coach par partie.
- Scénarios du coach : 6 demi-coups par ligne ; nom = ouverture ECO la plus profonde atteinte par la ligne, sinon nom de plan du LLM.
- Clé du cache du coach : modèle + FEN + lignes du moteur (les notes restent alignées sur les coups).
- Encadré Vigilance : le champ `risk` du scénario ouvert (ou du premier scénario).
- « Terminer et voir la revue » enregistre la partie telle quelle : une partie non finie reste sans résultat (elle ne compte pas dans le classement).
- Parties sauvegardées en local immédiatement, puis sur le serveur (regroupées par rafale de coups, 0,8 s).
- Revue : profondeur 14 par défaut, MultiPV 2 (pour détecter les coups forcés) ; l'analyse est calculée dans le navigateur puis stockée sur le serveur.
- Revue : la navigation parcourt tes coups ; l'échiquier montre la position après ton coup, avec la flèche du coup joué et celle du meilleur coup.
- Explications de la revue : seulement tes coups imprécis, erreurs et gaffes (60 au plus), plus un résumé ; les autres coups ont une phrase locale par catégorie.
- Courbe d'évaluation : avantage borné à ±10 pions, comme la maquette.
