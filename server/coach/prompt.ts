import type { CoachRequest } from '../../shared/coach';
import type { LlmPrompt } from '../llm/provider';

const SYSTEM = `Tu es un coach d'échecs bienveillant qui explique, en français simple, des lignes calculées par Stockfish à un joueur amateur.
Règles :
- Les coups sont fournis par le moteur : ne les change jamais, n'en ajoute pas, n'en retire pas. Recopie chaque coup dans "san" dans le même ordre.
- Pour chaque coup, une note d'une ou deux phrases : l'idée du coup, la menace créée ou parée. Adapte le vocabulaire au niveau du joueur.
- Les coups du joueur et ceux de l'adversaire alternent ; parle du joueur à la deuxième personne (« tu »), de l'adversaire comme « le bot ».
- "name" : un nom de plan court (ex. « Attaque sur f7 », « Rupture centrale »). "tag" : 2 à 4 mots.
- "risk" : le piège ou la menace adverse à surveiller dans cette ligne, concret (case, pièce, coup).
- Utilise la notation française dans les textes (R, D, T, F, C), mais recopie "san" exactement comme fourni.
- Un scénario par ligne, dans l'ordre des lignes.`;

const SIDE = { w: 'les Blancs', b: 'les Noirs' } as const;

export function buildCoachPrompt(request: CoachRequest): LlmPrompt {
  const lines = request.lines
    .map((line, i) => `Ligne ${i + 1} (éval. pour les Blancs ${line.eval}) : ${line.san.join(' ')}`)
    .join('\n');
  const user = [
    `Position (FEN) : ${request.fen}`,
    `Le joueur joue ${SIDE[request.playerColor]}, niveau environ ${request.playerRating} Elo. C'est à lui de jouer.`,
    `Ouverture : ${request.opening ?? 'hors répertoire'}`,
    'Lignes de Stockfish (meilleure d’abord) :',
    lines,
  ].join('\n');
  return { system: SYSTEM, user, maxTokens: 4000 };
}
