import { describe, expect, it } from 'vitest';
import {
  clampedPawns,
  cpToWinPercent,
  scoreToCp,
  whiteWinPercent,
  winPercentFor,
} from './winPercent';

describe('cpToWinPercent', () => {
  it('is 50 % for an equal position and symmetric', () => {
    expect(cpToWinPercent(0)).toBe(50);
    expect(cpToWinPercent(200) + cpToWinPercent(-200)).toBeCloseTo(100);
  });

  it('follows the logistic reference points', () => {
    expect(cpToWinPercent(100)).toBeCloseTo(59.1, 1);
    expect(cpToWinPercent(300)).toBeCloseTo(75.1, 1);
    expect(cpToWinPercent(1000)).toBeCloseTo(97.5, 1);
  });

  it('is monotonic', () => {
    expect(cpToWinPercent(50)).toBeLessThan(cpToWinPercent(51));
  });
});

describe('scores', () => {
  it('converts mates', () => {
    expect(scoreToCp({ kind: 'mate', value: 3 })).toBe(10_000);
    expect(scoreToCp({ kind: 'mate', value: -1 })).toBe(-10_000);
    expect(whiteWinPercent({ kind: 'mate', value: -2 })).toBe(0);
    expect(whiteWinPercent({ kind: 'mate', value: 0 })).toBe(50);
  });

  it('gives Black the complement', () => {
    expect(winPercentFor({ kind: 'cp', value: 100 }, 'b')).toBeCloseTo(40.9, 1);
  });

  it('clamps pawns for charts', () => {
    expect(clampedPawns({ kind: 'cp', value: 2500 })).toBe(10);
    expect(clampedPawns({ kind: 'mate', value: -4 })).toBe(-10);
    expect(clampedPawns({ kind: 'cp', value: -30 })).toBeCloseTo(-0.3);
  });
});
