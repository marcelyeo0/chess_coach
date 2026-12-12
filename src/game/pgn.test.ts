import { describe, expect, it } from 'vitest';
import { countPlies } from './pgn';

describe('countPlies', () => {
  it('counts half-moves, ignoring headers, comments and results', () => {
    expect(countPlies('[Event "?"]\n\n1. e4 c6 2. Qh5 {oups} d5 3. Bc4 *')).toBe(5);
    expect(countPlies('1... e5 2. Nf3 1-0')).toBe(2);
    expect(countPlies('')).toBe(0);
  });
});
