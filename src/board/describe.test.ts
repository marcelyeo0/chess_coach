import { describe, expect, it } from 'vitest';
import { describePosition, pieceName } from './describe';
import { parseFenPieces } from './geometry';

describe('describePosition', () => {
  it('lists pieces per side, strongest first', () => {
    const pieces = parseFenPieces('4k3/8/8/8/8/8/4P3/4K2R w K - 0 1');
    expect(describePosition(pieces)).toBe('Blancs : roi e1, tour h1, pion e2. Noirs : roi e8.');
  });

  it('names pieces in French', () => {
    expect(pieceName('bN')).toBe('cavalier noir');
    expect(pieceName('wQ')).toBe('dame blanche');
    expect(pieceName('bR')).toBe('tour noire');
  });
});
