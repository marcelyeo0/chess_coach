import { clampedPawns } from '../analysis/winPercent';
import type { Score } from '../engine/uci';

export const WIDTH = 300;
export const HEIGHT = 80;
const LIMIT = 10;

/** Polygon points of the white area (White advantage goes up). */
export function curvePoints(evals: readonly Score[]): string {
  if (evals.length === 0) return '';
  const step = evals.length > 1 ? WIDTH / (evals.length - 1) : WIDTH;
  const points = evals.map((score, i) => {
    const y = HEIGHT / 2 - (clampedPawns(score, LIMIT) * HEIGHT) / (2 * LIMIT);
    return `${(i * step).toFixed(1)},${y.toFixed(1)}`;
  });
  if (evals.length === 1) points.push(`${WIDTH},${points[0]!.split(',')[1]}`);
  return [`0,${HEIGHT}`, ...points, `${WIDTH},${HEIGHT}`].join(' ');
}

/** Position index under an x coordinate of the curve. */
export function indexAt(x: number, width: number, count: number): number {
  if (count <= 1 || width <= 0) return 0;
  return Math.max(0, Math.min(count - 1, Math.round((x / width) * (count - 1))));
}
