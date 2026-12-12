import { describe, expect, it } from 'vitest';
import {
  arrowLine,
  displayedSquares,
  gridToSquare,
  isLightSquare,
  parseFenPieces,
  pointToSquare,
  squareToGrid,
} from './geometry';

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

describe('square geometry', () => {
  it('maps squares to the grid for both orientations', () => {
    expect(squareToGrid('a8', 'white')).toEqual({ col: 0, row: 0 });
    expect(squareToGrid('h1', 'white')).toEqual({ col: 7, row: 7 });
    expect(squareToGrid('a8', 'black')).toEqual({ col: 7, row: 7 });
    expect(squareToGrid('h1', 'black')).toEqual({ col: 0, row: 0 });
  });

  it('round-trips grid positions', () => {
    for (const o of ['white', 'black'] as const) {
      for (const sq of ['a1', 'e4', 'h8', 'c6']) {
        expect(gridToSquare(squareToGrid(sq, o), o)).toBe(sq);
      }
    }
  });

  it('finds the square under a point', () => {
    expect(pointToSquare(10, 10, 800, 'white')).toBe('a8');
    expect(pointToSquare(799, 799, 800, 'white')).toBe('h1');
    expect(pointToSquare(10, 10, 800, 'black')).toBe('h1');
    expect(pointToSquare(-1, 10, 800, 'white')).toBeNull();
    expect(pointToSquare(800, 10, 800, 'white')).toBeNull();
  });

  it('knows square colours', () => {
    expect(isLightSquare('a1')).toBe(false);
    expect(isLightSquare('h1')).toBe(true);
    expect(isLightSquare('e4')).toBe(true);
  });

  it('lists 64 squares in display order', () => {
    const white = displayedSquares('white');
    expect(white).toHaveLength(64);
    expect(white[0]).toBe('a8');
    expect(white[63]).toBe('h1');
    expect(displayedSquares('black')[0]).toBe('h1');
  });
});

describe('parseFenPieces', () => {
  it('reads the starting position', () => {
    const pieces = parseFenPieces(START);
    expect(pieces.size).toBe(32);
    expect(pieces.get('e1')).toBe('wK');
    expect(pieces.get('d8')).toBe('bQ');
    expect(pieces.get('e4')).toBeUndefined();
  });

  it('rejects malformed FEN', () => {
    expect(() => parseFenPieces('8/8/8 w - - 0 1')).toThrow();
    expect(() => parseFenPieces('8/8/8/8/8/8/8/7x w - - 0 1')).toThrow();
  });
});

describe('arrowLine', () => {
  it('points from the origin square toward the target square', () => {
    const line = arrowLine('e2', 'e4', 'white');
    expect(line.x1).toBeCloseTo(450);
    expect(line.x2).toBeCloseTo(450);
    expect(line.y1).toBeLessThan(650);
    expect(line.y2).toBeGreaterThan(450);
    expect(line.y2).toBeLessThan(line.y1);
  });

  it('mirrors the arrow when the board is flipped', () => {
    const line = arrowLine('e2', 'e4', 'black');
    expect(line.x1).toBeCloseTo(350);
    expect(line.y2).toBeGreaterThan(line.y1);
  });
});
