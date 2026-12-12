import type { ExplainRequest } from '../../shared/review';
import type { LlmPrompt } from '../llm/provider';

const SYSTEM = `Tu es un coach d'échecs bienveillant. Tu commentes, en français simple, une partie qu'un joueur amateur vient de jouer contre un bot.
Les évaluations et les meilleurs coups viennent de Stockfish : ne les contredis pas et n'invente pas d'autres coups que ceux fournis.
Pour chaque coup à expliquer (identifié par son "ply") : deux ou trois phrases sur ce qui ne va pas dans le coup joué (pièce laissée en prise, menace ignorée, faiblesse créée…) et sur l'idée du meilleur coup. Recopie le "ply" tel quel.
Résumé : 3 à 5 phrases sur le déroulement de la partie et les deux ou trois leçons principales.
Parle au joueur à la deuxième personne (« tu ») et utilise la notation française (R, D, T, F, C).`;

const SIDE = { w: 'les Blancs', b: 'les Noirs' } as const;

export function buildExplainPrompt(request: ExplainRequest): LlmPrompt {
  const toExplain = request.toExplain
    .map(
      (m) =>
        `- ply ${m.ply} : ${m.played} (${m.category}, −${m.lossPercent.toFixed(0)} % de chances de gain, éval. ${m.evalBefore} → ${m.evalAfter})` +
        `${m.best ? `, meilleur coup ${m.best}` : ''}${m.reply ? `, réponse du bot ${m.reply}` : ''}`,
    )
    .join('\n');
  const user = [
    `Le joueur (environ ${request.playerRating} Elo) joue ${SIDE[request.playerColor]} contre ${request.botName}.`,
    `Résultat : ${request.result}. Ouverture : ${request.opening ?? 'hors répertoire'}.`,
    `Partie : ${request.moves}`,
    toExplain
      ? `Coups à expliquer :\n${toExplain}`
      : 'Aucun coup faible à expliquer : fais seulement le résumé.',
  ].join('\n');
  return { system: SYSTEM, user, maxTokens: 6000 };
}
