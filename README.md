# Coach64

Application web d'échecs personnelle : des parties contre des bots (Stockfish en local), un coach IA qui propose des scénarios d'ouverture et d'attaque/défense dessinés en flèches sur l'échiquier, un mode test sans coach suivi d'une revue coup par coup, et un suivi de la consommation de l'API.

> Projet en cours de construction. Ce README est complété à chaque étape.

## Stack

- Front : Vite, React, TypeScript (strict), CSS avec variables, police Inter.
- Règles d'échecs : chess.js. Moteur : Stockfish (WASM, Web Worker).
- Serveur : Node + TypeScript + Hono (`server/`), proxy vers l'API Anthropic et stockage SQLite.
- Qualité : ESLint, Prettier, Vitest (et Playwright pour le bout en bout).

## Installation et lancement

Prérequis : Node 20 ou plus récent.

```bash
npm i
cp .env.example .env   # puis renseigner ANTHROPIC_API_KEY
npm run dev            # front sur http://localhost:5173, serveur sur http://localhost:8787
```

La clé d'API reste côté serveur : le navigateur n'appelle que `/api/...`.

## Scripts

| Commande            | Rôle                                             |
| ------------------- | ------------------------------------------------ |
| `npm run dev`       | Lance le front (Vite) et le serveur ensemble     |
| `npm run build`     | Vérifie les types et construit le front          |
| `npm run lint`      | ESLint, zéro avertissement toléré                |
| `npm run typecheck` | Vérification TypeScript (front, config, serveur) |
| `npm test`          | Tests Vitest                                     |
| `npm run format`    | Formate le code avec Prettier                    |

## Ce qui marche déjà

- **Nouvelle partie** (`/new`) : 5 bots (Pion 600, Cavalier 1000, Fou 1400, Tour 1800, Roi 2400), mode coaché ou test, chronomètre et cadence, couleur. Les derniers choix sont mémorisés.
- **Partie** (`/play/:id`) : échiquier jouable (glisser-déposer ou clic-clic, points des coups légaux, choix de la promotion, son discret), pendules avec incrément et défaite au temps, barre d'évaluation verticale, tableau de bord (classement contre les bots, précision, ouverture ECO, cadence).
- **Coach IA** : à ton tour, Stockfish calcule 3 lignes (MultiPV 3) de 6 demi-coups. Le serveur demande au LLM un JSON validé par zod (`scenarios[{name, tag, steps[{san, note}], risk}]`), réessaie une fois si la sortie est invalide, puis affiche les lignes sans explications. Le LLM n'invente aucun coup : les coups affichés sont toujours ceux du moteur. Cache en mémoire et en SQLite. Clic sur un scénario : flèches de l'étape (opacité 0,9) et de l'étape suivante (0,38), puces de coups, Précédent / Suivant / Position réelle ; l'aperçu ne touche pas à la partie et disparaît dès que tu joues.
- **Mode test** (`/test/:id`) : même échiquier, sans flèches ni appel au LLM. Liste des coups, durée, coût IA 0 €, « Proposer nulle » (acceptée si l'évaluation reste entre −0,3 et +0,3 après 40 demi-coups), « Abandonner », « Terminer et voir la revue ». Les parties sont enregistrées en local puis dans SQLite.
- **Revue** (`/review/:id`) : Stockfish analyse chaque position dans le Web Worker (barre de progression), classe chaque coup, calcule la précision de chaque camp, trace la courbe d'évaluation (clic pour aller au coup). Navigation Précédent / Suivant, flèches ←/→ et liste de tes coups. Un seul appel LLM groupé explique tes imprécisions, erreurs et gaffes et résume la partie ; analyse et explications sont stockées : rouvrir une revue ne coûte rien.
- **Bots** : Stockfish 19 (WASM, Web Worker). Le moteur accepte `UCI_Elo` à partir de 1320 : Fou, Tour et Roi l'utilisent ; Pion et Cavalier utilisent `Skill Level`, un temps de réflexion court et un tirage parmi les N meilleurs coups. Un délai « humain » précède chaque coup. Toute la configuration est dans [`src/bots/bots.ts`](src/bots/bots.ts).
- **Serveur** (`server/`) : Hono + SQLite (better-sqlite3, migrations versionnées, colonne `user_id`). Chaque appel au LLM est enregistré avec ses tokens réels et son coût (`server/pricing.ts`, prix vérifiés le 2026-12-12). Endpoints `/api/usage`, `/api/estimates`, `/api/settings`, `/api/models`.
- **Ouvertures** : dataset ECO de Lichess (CC0), compilé dans `public/data/openings.json` par `scripts/build-openings.ts`.

## Maquette

La maquette validée est dans [`docs/maquette/`](docs/maquette/README-maquette.md). Les choix techniques non imposés sont notés dans [`docs/decisions.md`](docs/decisions.md).
