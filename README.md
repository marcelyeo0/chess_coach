# Coach64

Application web d'échecs personnelle : des parties contre des bots (Stockfish en local), un coach IA qui propose des scénarios d'ouverture et d'attaque/défense dessinés en flèches sur l'échiquier, un mode test sans coach suivi d'une revue coup par coup, et un suivi de la consommation de l'API.

Le moteur d'échecs tourne en local dans le navigateur, il est gratuit. Seules les explications en français passent par un modèle de langage, via un petit serveur qui garde la clé d'API et compte chaque centime dépensé.

![Partie coachée : scénario affiché en flèches](docs/screenshots/coached-game.png)

## Écrans

### Nouvelle partie (`/new`)

Choix du bot parmi 5 niveaux (Pion 600, Cavalier 1000, Fou 1400, Tour 1800, Roi 2400), chacun avec sa pièce en avatar, une description et un badge de niveau. Choix du mode (« Partie coachée » ou « Mode test (sans coach) ») avec le coût estimé, du chronomètre (1 min, 3 min, 5 min, 10 min, 15 | 10, 30 min ou sans limite de temps) et de la couleur (Blancs, Aléatoire, Noirs). Les derniers choix sont mémorisés.

![Nouvelle partie](docs/screenshots/new-game.png)

### Partie coachée (`/play/:id`)

- Échiquier jouable : glisser-déposer ou clic-clic, coups légaux en points, choix de la promotion, son discret.
- Pendules avec incrément et défaite au temps, si le chrono est activé.
- Barre d'évaluation verticale et tableau de bord : classement contre les bots, précision de la partie, ouverture ECO, cadence.
- Panneau **Coach IA** : à ton tour, Stockfish calcule 3 lignes (MultiPV 3) de 6 demi-coups. Chaque ligne devient un scénario (nom ECO si la ligne est théorique, sinon un nom de plan donné par le LLM, évaluation, étiquette). Un clic l'ouvre : flèches de l'étape et flèche pâle de l'étape suivante, puces de coups, Précédent / Suivant / Position réelle. L'aperçu ne touche pas à la partie et disparaît dès que tu joues. Chaque coup a une explication en français, et l'encadré Vigilance signale les menaces adverses.
- Carte **Consommation API** : anneau du budget mensuel, montant du mois, coût de la partie, appels et tokens (vraies données du serveur), fréquence d'analyse « À chaque coup » ou « Sur demande ».

### Mode test (`/test/:id`)

Même échiquier, sans flèches ni appel au LLM : badge « Enregistrement », encadré « Coach désactivé », liste des coups, durée, coût IA 0 €. « Proposer nulle » (le bot accepte si l'évaluation reste entre −0,3 et +0,3 après 40 demi-coups), « Abandonner », puis « Terminer et voir la revue ».

![Mode test](docs/screenshots/test-mode.png)

### Revue de partie (`/review/:id`)

Disponible pour toutes les parties. Stockfish analyse chaque position dans le Web Worker (barre de progression), classe chaque coup et calcule la précision de chaque camp. La courbe d'évaluation montre le coup courant ; un clic sur la courbe va au coup. La carte du coup courant donne la catégorie, le meilleur coup, l'explication et la réponse du bot ; sur l'échiquier, la flèche du coup joué et celle du meilleur coup. Navigation : Précédent / Suivant, flèches ←/→ du clavier et liste de tes coups. Un seul appel LLM groupé explique tes imprécisions, erreurs et gaffes et résume la partie ; analyse et explications sont stockées, rouvrir une revue ne coûte rien.

![Revue de partie](docs/screenshots/review.png)

### Et aussi

- **Revues de parties** (`/games`) : historique avec résultat, bot, mode, lien vers la revue (et « Reprendre » pour une partie en cours).
- **Statistiques** (`/stats`) : évolution du classement, résultats par bot, dépense API du mois.
- **Paramètres et API** (`/settings`) : budget mensuel, modèle du LLM, fréquence d'analyse par défaut, profondeurs du moteur, nom, son, crédits.
- **À propos** (`/about`) : présentation et crédits.

Sur téléphone, la barre latérale passe au-dessus et le panneau du coach sous l'échiquier.

<p align="center"><img src="docs/screenshots/mobile-coached-game.png" alt="Partie coachée sur téléphone" width="300"></p>

## Charte visuelle

| Élément                                | Couleur               |
| -------------------------------------- | --------------------- |
| Fond de page                           | `#312e2b`             |
| Barre latérale                         | `#262421`             |
| Panneaux                               | `#262522`             |
| Cartes                                 | `#2c2a27` / `#33312d` |
| Bordures                               | `#3a3733`             |
| Texte / secondaire                     | `#ffffff` / `#bababa` |
| Accent (texte sombre `#1b1b1b` dessus) | `#81b64c`             |
| Cases claires / foncées                | `#ebecd0` / `#739552` |
| Dernier coup                           | `#f5f682` / `#b9ca43` |

Police Inter. Pièces cburnett. Icônes SVG à trait faites maison, sans emoji.

### Légende des flèches

Flèches de 13 px, tête triangulaire, opacité 0,9 ; l'étape suivante d'un scénario est à 0,38.

| Flèche                | Couleur   |
| --------------------- | --------- |
| Ton coup              | `#ffaa00` |
| Réponse du bot        | `#4f9cff` |
| Meilleur coup (revue) | `#22c3e6` |
| Erreur                | `#ff8a1f` |
| Gaffe                 | `#e0453a` |

### Catégories de la revue

| Badge | Catégorie   | Règle                                         | Couleur   |
| ----- | ----------- | --------------------------------------------- | --------- |
| T     | Théorique   | coup présent dans le livre ECO                | `#a88865` |
| ★     | Meilleur    | premier choix du moteur                       | `#22c3e6` |
| ✓     | Bon         | perte < 5 % de chances de gain                | `#96bc4b` |
| ?!    | Imprécision | perte de 5 à 10 %                             | `#f7c631` |
| ?     | Erreur      | perte de 10 à 20 %                            | `#ff8a1f` |
| ??    | Gaffe       | perte ≥ 20 %                                  | `#e0453a` |
| □     | Forcé       | seul coup légal, ou seul coup qui ne perd pas | `#8b8987` |

Les seuils sont réglables dans [`src/review/thresholds.ts`](src/review/thresholds.ts). Les formules sont détaillées plus bas.

## Architecture

```mermaid
flowchart LR
  subgraph Navigateur
    UI[React<br/>écrans, échiquier, coach, revue]
    BOT[Web Worker<br/>Stockfish WASM : bot]
    ANA[Web Worker<br/>Stockfish WASM : analyse]
    LS[(localStorage<br/>réglages, parties)]
    UI <-- UCI --> BOT
    UI <-- UCI --> ANA
    UI <--> LS
  end
  subgraph Serveur Node
    API[Hono<br/>/api/...]
    LLM[LLMProvider<br/>implémentation Anthropic]
    DB[(SQLite<br/>games, moves, reviews,<br/>llm_calls, settings, coach_cache)]
    API --> LLM
    API <--> DB
  end
  UI -- fetch /api --> API
  LLM -- clé d'API côté serveur --> ANTH[API Anthropic]
```

- **Front** (`src/`) : Vite, React 19, TypeScript strict, CSS avec variables. Règles avec chess.js.
- **Moteur** : Stockfish 19 en WebAssembly (paquet npm `stockfish`), un worker pour le bot et un pour l'analyse, pilotés en UCI par un wrapper typé (`src/engine/`). Il choisit tous les coups : le LLM ne fait qu'expliquer.
- **Serveur** (`server/`) : Hono sur Node. Il est le seul à connaître la clé d'API. Il valide les entrées et les sorties du LLM avec zod, met en cache coach et revues, enregistre chaque appel (tokens réels, coût, date, partie) et stocke parties et revues.
- **Types partagés** (`shared/`) : schémas zod communs au front et au serveur.
- **SQLite** (better-sqlite3) : migrations versionnées, colonne `user_id` partout (fixée à `me`).
- **Tests** : Vitest pour la logique (classification, précision, coûts, parseur UCI, coups, routes), Playwright pour deux parcours complets.

| Dossier                     | Contenu                                                                     |
| --------------------------- | --------------------------------------------------------------------------- |
| `src/board`                 | Échiquier SVG/CSS, flèches, interaction, description pour lecteurs d'écran  |
| `src/chess`                 | État de partie, liste des coups, notation française, son                    |
| `src/engine`                | Wrapper UCI de Stockfish                                                    |
| `src/bots`                  | Configuration des 5 bots (`bots.ts`) et choix du coup                       |
| `src/coach`                 | Lignes MultiPV, scénarios, aperçu par étapes                                |
| `src/review`                | Analyse, classification, précision, courbe, écran de revue                  |
| `src/usage`                 | Anneau et carte de consommation                                             |
| `server/llm`                | Interface `LLMProvider`, implémentation Anthropic, faux fournisseur de test |
| `server/db`, `server/repos` | Migrations et accès SQLite                                                  |

## Installation et lancement

Prérequis : Node 20 ou plus récent.

```bash
npm i                  # copie aussi le moteur Stockfish dans public/engine
cp .env.example .env   # puis renseigner ANTHROPIC_API_KEY
npm run dev            # front sur http://localhost:5173, serveur sur http://localhost:8787
```

Sans clé, tout marche sauf les explications : le coach affiche les lignes du moteur et la revue des phrases locales par catégorie.

| Variable (`.env`)    | Rôle                                           | Par défaut          |
| -------------------- | ---------------------------------------------- | ------------------- |
| `ANTHROPIC_API_KEY`  | Clé d'API, lue seulement par le serveur        | vide                |
| `LLM_MODEL`          | Modèle par défaut (modifiable dans Paramètres) | `claude-opus-5-5`   |
| `PORT`               | Port du serveur                                | `8787`              |
| `DATABASE_PATH`      | Fichier SQLite                                 | `./data/coach64.db` |
| `APP_USER_ID`        | Utilisateur unique de la version perso         | `me`                |
| `MONTHLY_BUDGET_EUR` | Budget mensuel initial                         | `5`                 |
| `USD_TO_EUR`         | Taux de conversion des prix                    | `0.92`              |

La clé d'API reste côté serveur : le navigateur n'appelle que `/api/...`. Le fichier `.env` est ignoré par git.

## Scripts

| Commande              | Rôle                                                           |
| --------------------- | -------------------------------------------------------------- |
| `npm run dev`         | Lance le front (Vite) et le serveur ensemble                   |
| `npm run build`       | Vérifie les types et construit le front                        |
| `npm run lint`        | ESLint, zéro avertissement toléré                              |
| `npm run typecheck`   | Vérification TypeScript (front, config, serveur, e2e)          |
| `npm test`            | Tests Vitest                                                   |
| `npm run e2e`         | Tests Playwright (serveur et base temporaires, sans clé d'API) |
| `npm run screenshots` | Régénère les captures de `docs/screenshots/`                   |
| `npm run check`       | Lint, types et tests d'un coup                                 |
| `npm run format`      | Formate le code avec Prettier                                  |

Le livre d'ouvertures `public/data/openings.json` est généré par `npx tsx scripts/build-openings.ts <dossier des fichiers a.tsv … e.tsv>` à partir du dataset Lichess.

## IA : ce qui est gratuit, ce qui est payant

**Gratuit** : Stockfish tourne dans ton navigateur. Bots, barre d'évaluation, lignes du coach, analyse et classification de la revue ne coûtent rien.

**Payant** : seules les explications en français passent par le LLM, via le serveur.

- Coach : un appel par position où tu es au trait (ou seulement sur « Analyser » en mode « Sur demande »), mis en cache par FEN en mémoire et en SQLite.
- Revue : un seul appel groupé par partie pour tes imprécisions, erreurs et gaffes plus un résumé, stocké en base.

Chaque appel enregistre les tokens réels renvoyés par l'API et son coût, calculé avec [`server/pricing.ts`](server/pricing.ts) (prix vérifiés le 2026-12-12 sur la page officielle des tarifs). L'anneau et les statistiques lisent la table `llm_calls`. Les estimations utilisent ta moyenne réelle dès qu'il y a des appels, sinon une taille typique (coach : 1 500 tokens d'entrée et 900 de sortie ; revue : 3 500 et 3 000).

| Modèle                       | Prix entrée / sortie (par million de tokens) | Partie coachée (30 coups + revue) | Partie test (revue seule) |
| ---------------------------- | -------------------------------------------- | --------------------------------- | ------------------------- |
| Claude Opus 5.5 (par défaut) | 4 $ / 20 $                                   | ≈ 0,73 €                          | ≈ 0,07 €                  |
| Claude Sonnet 5.5            | 2 $ / 10 $                                   | ≈ 0,37 €                          | ≈ 0,03 €                  |
| Claude Haiku 5.5             | 0,10 $ / 0,50 $                              | ≈ 0,02 €                          | ≈ 0,002 €                 |

Taux de conversion 0,92 € pour 1 $ (réglable avec `USD_TO_EUR`). Avec le budget par défaut de 5 € par mois : environ 7 parties coachées sous Opus 5.5, ou plusieurs centaines sous Haiku 5.5. Le modèle se change dans Paramètres.

### Formules

- **Chances de gain** (point de vue du camp qui joue) : `win% = 50 + 50 × (2 / (1 + e^(−0,00368208 × cp)) − 1)`, avec `cp` l'évaluation en centipions ; un mat vaut 100 % ou 0 %. C'est la courbe logistique utilisée par Lichess. Voir [`src/analysis/winPercent.ts`](src/analysis/winPercent.ts).
- **Perte d'un coup** : chances de gain avant le coup moins chances de gain après, pour le camp qui a joué (0 si le coup est celui du moteur).
- **Précision d'un camp** : `103,1668 × e^(−0,04354 × perte moyenne) − 3,1669`, bornée entre 0 et 100 (perte moyenne de 5 % : 80 % ; de 10 % : 64 % ; de 20 % : 40 %). Voir [`src/review/accuracy.ts`](src/review/accuracy.ts).
- **Classement contre les bots** : Elo classique, départ à 1 200, K = 32, chaque partie terminée comptant contre l'Elo du bot.

## Crédits et licences

- **Pièces cburnett** : Colin M.L. Burnett, sous triple licence GPL, BSD et CC BY-SA. Fichiers dans `public/pieces/`.
- **Stockfish** : moteur d'échecs libre sous GPLv3, build WebAssembly du paquet npm `stockfish`. Il est copié dans `public/engine/` à l'installation, pas versionné.
- **Ouvertures ECO** : [lichess-org/chess-openings](https://github.com/lichess-org/chess-openings), domaine public (CC0).
- **chess.js** (BSD-2), **React**, **Vite**, **Hono**, **better-sqlite3**, **zod** (MIT), police **Inter** (SIL Open Font License).

Ces crédits sont aussi dans les écrans « Paramètres et API » et « À propos ». Coach64 n'utilise aucun nom, logo, jeu de pièces ni icône d'un site d'échecs commercial.

## Feuille de route : version publique

Cette branche est la version personnelle : un seul utilisateur, une seule clé d'API, celle du serveur. Rien de ce qui suit n'est implémenté ; le code est seulement préparé pour ne pas bloquer cette évolution :

- toute la configuration propre à l'usage perso (clé, modèle, budget, utilisateur, port, base) passe par [`server/config.ts`](server/config.ts) et des variables d'environnement ;
- le reste du serveur ne connaît que l'interface `LLMProvider` ([`server/llm/provider.ts`](server/llm/provider.ts)) : on peut ajouter OpenAI, Mistral, etc. sans toucher au coach ni à la revue ;
- toutes les tables ont une colonne `user_id` (valeur fixe `me` pour l'instant), et chaque requête filtre déjà dessus.

Deux pistes, non tranchées :

### Piste 1 : chacun apporte sa clé (BYOK)

- **Clé chiffrée côté serveur** : l'utilisateur saisit sa clé une fois, le serveur la chiffre (par exemple AES-GCM avec une clé maîtresse hors de la base) et l'utilise pour ses appels. Il faut une authentification, une rotation de la clé maîtresse et une politique claire en cas de fuite de la base.
- **Clé stockée seulement dans le navigateur** : la clé ne quitte pas le poste et est envoyée à chaque requête au serveur, qui la transmet sans la garder (ou le navigateur appelle l'API directement si le fournisseur l'autorise). Moins de responsabilité côté serveur, mais la clé est exposée à tout script de la page : il faut une politique de sécurité du contenu stricte et aucune dépendance douteuse.
- Dans les deux cas, le coût est payé par l'utilisateur ; le suivi de consommation reste utile, par utilisateur.

### Piste 2 : abonnement

- **Authentification** : comptes utilisateurs, sessions, réinitialisation du mot de passe ou connexion par un fournisseur d'identité ; `user_id` devient l'identifiant réel.
- **Paiement** : Stripe (abonnement mensuel, webhooks pour activer ou couper l'accès, factures).
- **Quotas par utilisateur** : budget mensuel ou nombre d'appels par formule, appliqués par le serveur à partir de `llm_calls` ; choix du modèle selon la formule (par exemple Haiku pour l'offre d'entrée).
- La clé reste celle du service : la marge dépend du modèle et du cache, d'où l'intérêt des estimations déjà en place.

### Licence : Stockfish et la GPLv3

Stockfish est sous GPLv3. Pour un usage personnel, rien à faire. Si l'application est **distribuée** (servie à d'autres personnes, le moteur WASM étant envoyé dans leur navigateur), il faut respecter la GPLv3 pour Stockfish : fournir son code source (ou un lien vers la version exacte), garder sa licence et ses mentions, et ne pas restreindre les droits des utilisateurs sur ce composant. La question ouverte est la portée sur le reste de l'application : un moteur exécuté dans un worker séparé et piloté par le protocole UCI est souvent considéré comme un programme distinct, mais ce point dépend de la façon dont il est intégré et distribué. Options possibles : publier tout Coach64 sous GPLv3, garder le moteur nettement séparé et documenter cette séparation, ou faire tourner l'analyse côté serveur (la GPLv3 ne l'impose pas pour un service en ligne, contrairement à l'AGPL). Le choix reste à faire, idéalement avec un avis juridique.

## Maquette

La maquette validée est dans [`docs/maquette/`](docs/maquette/README-maquette.md). Les choix techniques non imposés sont notés dans [`docs/decisions.md`](docs/decisions.md).
