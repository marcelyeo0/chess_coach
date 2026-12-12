import type { ExplainRequest, ReviewMove } from '../../shared/review';
import { getBot } from '../bots/bots';
import { END_REASON_LABELS, numberedSan, toFrenchSan } from '../chess/game';
import { formatScore } from '../engine/uci';
import { cadenceLabel } from '../game/cadences';
import { playerOutcome, type GameRecord } from '../game/record';
import { CLASS_INFO, EXPLAINED_CLASSES } from './classify';

const OUTCOME = { win: 'Victoire', loss: 'Défaite', draw: 'Nulle' } as const;

/** "Défaite · échec et mat au 7e coup · mode test, sans chrono". */
export function resultLine(record: GameRecord, plies: number): string {
  const outcome = playerOutcome(record);
  const parts: string[] = [];
  if (outcome) {
    const moveNumber = Math.ceil(plies / 2);
    const reason = record.endReason ? END_REASON_LABELS[record.endReason] : null;
    parts.push(OUTCOME[outcome]);
    if (reason) parts.push(`${reason} au ${moveNumber}${moveNumber === 1 ? 'er' : 'e'} coup`);
  } else {
    parts.push('Partie non terminée');
  }
  const mode = record.mode === 'test' ? 'mode test' : 'partie coachée';
  const clock = record.cadence ? cadenceLabel(record.cadence).split(' · ')[0]! : 'sans chrono';
  parts.push(`${mode}, ${clock.toLowerCase()}`);
  return parts.join(' · ');
}

/** Short local explanation, used until (or instead of) the LLM explanation. */
export function fallbackExplanation(move: ReviewMove): string {
  const loss = Math.round(move.loss);
  switch (move.cls) {
    case 'book':
      return 'Coup théorique : il suit le répertoire des ouvertures.';
    case 'forced':
      return 'Coup forcé : c’était le seul coup qui ne perdait pas.';
    case 'best':
      return 'Le meilleur coup selon Stockfish.';
    case 'good':
      return 'Bon coup : il garde l’essentiel de tes chances.';
    case 'inaccuracy':
      return `Imprécision : tu perds environ ${loss} % de chances de gain.`;
    case 'mistake':
      return `Erreur : tu perds environ ${loss} % de chances de gain.`;
    case 'blunder':
      return `Gaffe : tu perds environ ${loss} % de chances de gain.`;
  }
}

/** Data of the single grouped LLM call of a review. */
export function buildExplainRequest(
  record: GameRecord,
  moves: readonly ReviewMove[],
  { playerRating, opening }: { playerRating: number; opening: string | null },
): ExplainRequest {
  const label = (m: ReviewMove) => numberedSan(m.ply, m.san);
  return {
    playerColor: record.playerColor,
    playerRating: Math.max(100, Math.min(3500, Math.round(playerRating))),
    botName: getBot(record.botId).name,
    result: resultLine(record, moves.length),
    opening,
    moves: moves
      .map((m, i) => (m.mover === 'w' || i === 0 ? label(m) : toFrenchSan(m.san)))
      .join(' ')
      .slice(0, 4000),
    toExplain: moves
      .filter((m) => m.mover === record.playerColor && EXPLAINED_CLASSES.includes(m.cls))
      .slice(0, 60)
      .map((m) => {
        const reply = moves[m.ply + 1];
        return {
          ply: m.ply,
          played: label(m),
          best: m.bestSan ? numberedSan(m.ply, m.bestSan) : null,
          category: CLASS_INFO[m.cls].label,
          lossPercent: Math.round(m.loss * 10) / 10,
          evalBefore: formatScore(m.evalBefore),
          evalAfter: formatScore(m.evalAfter),
          reply: reply ? numberedSan(reply.ply, reply.san) : null,
        };
      }),
  };
}
