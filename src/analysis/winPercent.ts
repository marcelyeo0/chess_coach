import type { Score } from '../engine/uci';

/**
 * Centipawns to winning chances, the logistic curve used by Lichess:
 *
 *   win% = 50 + 50 × (2 / (1 + e^(−0.00368208 × cp)) − 1)
 *
 * It was fitted on real games: +100 cp ≈ 59 %, +300 cp ≈ 75 %, +1000 cp ≈ 98 %.
 * Mate scores map to 100 % (or 0 %) for the side that mates.
 */
export const WIN_PERCENT_K = 0.00368208;
/** Centipawn value used for mate scores. */
export const MATE_CP = 10_000;

export function cpToWinPercent(cp: number): number {
  const bounded = Math.max(-MATE_CP, Math.min(MATE_CP, cp));
  return 50 + 50 * (2 / (1 + Math.exp(-WIN_PERCENT_K * bounded)) - 1);
}

/** Converts a score to centipawns, mates becoming ±MATE_CP. */
export function scoreToCp(score: Score): number {
  if (score.kind === 'cp') return score.value;
  if (score.value === 0) return 0;
  return score.value > 0 ? MATE_CP : -MATE_CP;
}

/** Winning chances of White for a White-POV score. */
export function whiteWinPercent(score: Score): number {
  if (score.kind === 'mate') {
    if (score.value === 0) return 50;
    return score.value > 0 ? 100 : 0;
  }
  return cpToWinPercent(score.value);
}

/** Winning chances of `color` for a White-POV score. */
export function winPercentFor(score: Score, color: 'w' | 'b'): number {
  const white = whiteWinPercent(score);
  return color === 'w' ? white : 100 - white;
}

/** Evaluation in pawns clamped to ±limit, for charts. */
export function clampedPawns(score: Score, limit = 10): number {
  return Math.max(-limit, Math.min(limit, scoreToCp(score) / 100));
}
