/**
 * Review thresholds, in percentage points of winning chances lost by the move
 * (see src/analysis/winPercent.ts for the centipawn → win% conversion).
 * Change them here only.
 */
export const THRESHOLDS = {
  /** Below this loss the move is "Bon". */
  good: 5,
  /** From `good` to this value: "Imprécision". */
  inaccuracy: 10,
  /** From `inaccuracy` to this value: "Erreur". At or above: "Gaffe". */
  mistake: 20,
  /**
   * "Forcé": the best move is the only one that does not lose. When every other
   * move loses at least this much compared to the best move, the best move is forced.
   */
  forcedGap: 20,
} as const;
