import type { Score } from '../engine/uci';
import { sideAccuracy } from '../review/accuracy';
import { winLoss } from '../review/classify';
import { winPercentFor } from './winPercent';

/**
 * Win% losses of `color`'s moves, using the evaluation (White POV) known for each
 * position. `fens[i]` is the position before ply i; `fens[i + 1]` the one after.
 * Moves whose evaluations are not known yet are skipped.
 */
export function movesLosses(
  fens: readonly string[],
  evals: ReadonlyMap<string, Score>,
  color: 'w' | 'b',
): number[] {
  const losses: number[] = [];
  for (let ply = 0; ply + 1 < fens.length; ply++) {
    const before = fens[ply];
    const after = fens[ply + 1];
    if (!before || !after || before.split(' ')[1] !== color) continue;
    const evalBefore = evals.get(before);
    const evalAfter = evals.get(after);
    if (!evalBefore || !evalAfter) continue;
    losses.push(
      winLoss({
        winBefore: winPercentFor(evalBefore, color),
        winAfter: winPercentFor(evalAfter, color),
      }),
    );
  }
  return losses;
}

export function liveAccuracy(
  fens: readonly string[],
  evals: ReadonlyMap<string, Score>,
  color: 'w' | 'b',
): number | null {
  return sideAccuracy(movesLosses(fens, evals, color));
}
