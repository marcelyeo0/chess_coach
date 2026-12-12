import { describe, expect, it } from 'vitest';
import { classifyMove, winLoss, type MoveFacts } from './classify';

const base: MoveFacts = {
  played: 'e2e4',
  best: 'd2d4',
  winBefore: 55,
  winAfter: 55,
  winSecond: 54,
  legalMoves: 20,
  inBook: false,
};

describe('classifyMove', () => {
  it('marks book moves as theory first', () => {
    expect(classifyMove({ ...base, inBook: true, winAfter: 0 })).toBe('book');
  });

  it('marks the engine choice as best', () => {
    expect(classifyMove({ ...base, played: 'd2d4' })).toBe('best');
  });

  it('classifies by win% loss with the configured thresholds', () => {
    expect(classifyMove({ ...base, winAfter: 50.1 })).toBe('good');
    expect(classifyMove({ ...base, winAfter: 50 })).toBe('inaccuracy');
    expect(classifyMove({ ...base, winAfter: 45.1 })).toBe('inaccuracy');
    expect(classifyMove({ ...base, winAfter: 45 })).toBe('mistake');
    expect(classifyMove({ ...base, winAfter: 35.1 })).toBe('mistake');
    expect(classifyMove({ ...base, winAfter: 35 })).toBe('blunder');
    expect(classifyMove({ ...base, winBefore: 90, winAfter: 5 })).toBe('blunder');
  });

  it('classifies blunders by win% loss even when the eval stays positive', () => {
    expect(classifyMove({ ...base, winBefore: 99, winAfter: 75 })).toBe('blunder');
  });

  it('marks the only legal move as forced', () => {
    expect(classifyMove({ ...base, legalMoves: 1, winAfter: 10 })).toBe('forced');
  });

  it('marks the only move that does not lose as forced', () => {
    expect(classifyMove({ ...base, played: 'd2d4', winBefore: 50, winSecond: 20 })).toBe('forced');
    expect(classifyMove({ ...base, played: 'd2d4', winBefore: 50, winSecond: 35 })).toBe('best');
  });

  it('never reports a negative loss', () => {
    expect(winLoss({ winBefore: 40, winAfter: 48 })).toBe(0);
  });
});
