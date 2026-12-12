/**
 * Accuracy of a side, derived from its average win% loss per move:
 *
 *   accuracy = 103.1668 × e^(−0.04354 × averageLoss) − 3.1669, clamped to 0–100
 *
 * This is the per-move accuracy curve published by Lichess, applied to the mean
 * loss: 0 loss → 100 %, 5 points → ≈ 80 %, 10 → ≈ 64 %, 20 → ≈ 40 %.
 */
export function accuracyFromAverageLoss(averageLoss: number): number {
  const raw = 103.1668 * Math.exp(-0.04354 * Math.max(0, averageLoss)) - 3.1669;
  return Math.max(0, Math.min(100, raw));
}

/** Accuracy from a list of per-move win% losses; null without moves. */
export function sideAccuracy(losses: readonly number[]): number | null {
  if (losses.length === 0) return null;
  const average = losses.reduce((sum, l) => sum + Math.max(0, l), 0) / losses.length;
  return accuracyFromAverageLoss(average);
}

export function formatAccuracy(value: number | null): string {
  return value === null ? '—' : `${Math.round(value)} %`;
}
