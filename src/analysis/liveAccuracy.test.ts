import { describe, expect, it } from 'vitest';
import type { Score } from '../engine/uci';
import { liveAccuracy, movesLosses } from './liveAccuracy';

const W0 = 'p0 w - - 0 1';
const B1 = 'p1 b - - 0 1';
const W2 = 'p2 w - - 0 2';
const B3 = 'p3 b - - 0 2';

const cp = (value: number): Score => ({ kind: 'cp', value });

describe('live accuracy', () => {
  it('measures only the moves of the requested side', () => {
    const evals = new Map([
      [W0, cp(30)],
      [B1, cp(30)],
      [W2, cp(30)],
      [B3, cp(-300)],
    ]);
    const losses = movesLosses([W0, B1, W2, B3], evals, 'w');
    expect(losses).toHaveLength(2);
    expect(losses[0]).toBe(0);
    expect(losses[1]).toBeGreaterThan(20);
    expect(movesLosses([W0, B1, W2, B3], evals, 'b')).toEqual([0]);
  });

  it('skips moves without known evaluations', () => {
    expect(movesLosses([W0, B1], new Map([[W0, cp(0)]]), 'w')).toEqual([]);
    expect(liveAccuracy([W0, B1], new Map(), 'w')).toBeNull();
  });
});
