import { THRESHOLDS } from './thresholds';

export type MoveClass = 'book' | 'forced' | 'best' | 'good' | 'inaccuracy' | 'mistake' | 'blunder';

export interface ClassInfo {
  label: string;
  symbol: string;
  color: string;
  /** Text colour on the badge. */
  ink: string;
}

export const CLASS_INFO: Record<MoveClass, ClassInfo> = {
  book: { label: 'Théorique', symbol: 'T', color: '#a88865', ink: '#1b1b1b' },
  best: { label: 'Meilleur', symbol: '★', color: '#22c3e6', ink: '#1b1b1b' },
  good: { label: 'Bon', symbol: '✓', color: '#96bc4b', ink: '#1b1b1b' },
  inaccuracy: { label: 'Imprécision', symbol: '?!', color: '#f7c631', ink: '#1b1b1b' },
  mistake: { label: 'Erreur', symbol: '?', color: '#ff8a1f', ink: '#1b1b1b' },
  blunder: { label: 'Gaffe', symbol: '??', color: '#e0453a', ink: '#ffffff' },
  forced: { label: 'Forcé', symbol: '□', color: '#8b8987', ink: '#1b1b1b' },
};

/** Display order of the categories. */
export const CLASS_ORDER: MoveClass[] = [
  'book',
  'best',
  'good',
  'inaccuracy',
  'mistake',
  'blunder',
  'forced',
];

export interface MoveFacts {
  /** Move played, UCI. */
  played: string;
  /** Engine's first choice in the position before the move, UCI. */
  best: string | null;
  /** Mover's winning chances (0–100) after the best move. */
  winBefore: number;
  /** Mover's winning chances (0–100) after the move played. */
  winAfter: number;
  /** Mover's winning chances after the engine's second choice, if any. */
  winSecond?: number | null;
  legalMoves: number;
  /** True when the move keeps the game in the ECO book. */
  inBook: boolean;
}

/** Winning chances lost by the move, never negative. */
export function winLoss(facts: Pick<MoveFacts, 'winBefore' | 'winAfter'>): number {
  return Math.max(0, facts.winBefore - facts.winAfter);
}

/**
 * Classification, checked in this order:
 * 1. Théorique: the move is in the ECO book.
 * 2. Forcé: only one legal move, or the move played is the engine's choice and
 *    the second choice loses at least THRESHOLDS.forcedGap more (only one move does not lose).
 * 3. Meilleur: the engine's first choice.
 * 4. Then by win% loss: < 5 Bon, 5–10 Imprécision, 10–20 Erreur, ≥ 20 Gaffe.
 */
export function classifyMove(facts: MoveFacts): MoveClass {
  if (facts.inBook) return 'book';
  const isBest = facts.best !== null && facts.played === facts.best;
  if (facts.legalMoves === 1) return 'forced';
  if (
    isBest &&
    facts.winSecond !== undefined &&
    facts.winSecond !== null &&
    facts.winBefore - facts.winSecond >= THRESHOLDS.forcedGap
  ) {
    return 'forced';
  }
  if (isBest) return 'best';
  const loss = winLoss(facts);
  if (loss < THRESHOLDS.good) return 'good';
  if (loss < THRESHOLDS.inaccuracy) return 'inaccuracy';
  if (loss < THRESHOLDS.mistake) return 'mistake';
  return 'blunder';
}

/** Categories that get an LLM explanation in the review. */
export const EXPLAINED_CLASSES: readonly MoveClass[] = ['inaccuracy', 'mistake', 'blunder'];
