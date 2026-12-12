import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import {
  applyMove,
  applyUci,
  checkSquare,
  gameStatus,
  legalDests,
  moveRows,
  numberedSan,
  toFrenchSan,
  uciLineToSan,
  START_FEN,
} from './game';

describe('applyMove', () => {
  it('plays legal moves and rejects illegal ones without throwing', () => {
    const chess = new Chess();
    expect(applyMove(chess, 'e2', 'e4')?.san).toBe('e4');
    expect(applyMove(chess, 'e2', 'e5')).toBeNull();
    expect(chess.history()).toEqual(['e4']);
  });

  it('promotes to the chosen piece', () => {
    const chess = new Chess('8/4P3/8/8/8/8/8/4K2k w - - 0 1');
    expect(applyMove(chess, 'e7', 'e8', 'n')?.san).toBe('e8=N');
  });

  it('plays UCI moves including castling and promotion', () => {
    const chess = new Chess('r3k2r/8/8/8/8/8/6p1/R3K2R b KQkq - 0 1');
    expect(applyUci(chess, 'e8g8')?.san).toBe('O-O');
    expect(applyUci(chess, 'e1c1')?.san).toBe('O-O-O');
    expect(applyUci(chess, 'g2g1r')?.san).toBe('g1=R');
  });
});

describe('legalDests', () => {
  it('lists the 20 starting moves grouped by origin', () => {
    const dests = legalDests(new Chess());
    expect([...dests.values()].flat()).toHaveLength(20);
    expect(dests.get('g1')?.sort()).toEqual(['f3', 'h3']);
  });
});

describe('gameStatus', () => {
  it('detects checkmate and the winner', () => {
    const chess = new Chess();
    for (const m of ['f3', 'e5', 'g4', 'Qh4#']) chess.move(m);
    expect(gameStatus(chess)).toEqual({ over: true, result: '0-1', reason: 'checkmate' });
  });

  it('detects stalemate', () => {
    expect(gameStatus(new Chess('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1')).reason).toBe('stalemate');
  });

  it('detects insufficient material', () => {
    expect(gameStatus(new Chess('8/8/4k3/8/8/4K3/8/8 w - - 0 1')).reason).toBe('insufficient');
  });

  it('detects threefold repetition', () => {
    const chess = new Chess();
    for (const m of ['Nf3', 'Nf6', 'Ng1', 'Ng8', 'Nf3', 'Nf6', 'Ng1', 'Ng8']) chess.move(m);
    expect(gameStatus(chess).reason).toBe('threefold');
  });

  it('reports a game in progress', () => {
    expect(gameStatus(new Chess())).toEqual({ over: false, result: null, reason: null });
  });
});

describe('helpers', () => {
  it('finds the checked king', () => {
    const chess = new Chess();
    for (const m of ['e4', 'f5', 'Qh5+']) chess.move(m);
    expect(checkSquare(chess)).toBe('e8');
    expect(checkSquare(new Chess())).toBeNull();
  });

  it('converts a UCI line to SAN and stops at illegal moves', () => {
    expect(uciLineToSan(START_FEN, ['e2e4', 'e7e5', 'g1f3', 'zzzz', 'b8c6'])).toEqual([
      'e4',
      'e5',
      'Nf3',
    ]);
  });

  it('writes moves in French notation', () => {
    expect(toFrenchSan('Nxe5')).toBe('Cxe5');
    expect(toFrenchSan('Qxg2')).toBe('Dxg2');
    expect(toFrenchSan('exd8=Q+')).toBe('exd8=D+');
    expect(toFrenchSan('O-O')).toBe('O-O');
    expect(numberedSan(4, 'Bc4')).toBe('3. Fc4');
    expect(numberedSan(5, 'Nd4')).toBe('3… Cd4');
  });

  it('groups moves in numbered rows', () => {
    expect(moveRows(['e4', 'e5', 'Nf3'])).toEqual([
      { number: 1, white: 'e4', black: 'e5' },
      { number: 2, white: 'Nf3', black: undefined },
    ]);
  });
});

describe('gameFens', () => {
  it('lists the start position then the position after each move', async () => {
    const { gameFens } = await import('./game');
    const chess = new Chess();
    chess.move('e4');
    chess.move('e5');
    const fens = gameFens(chess.history({ verbose: true }), chess.fen());
    expect(fens).toHaveLength(3);
    expect(fens[0]).toBe(START_FEN);
    expect(fens[2]).toBe(chess.fen());
    expect(gameFens([], START_FEN)).toEqual([START_FEN]);
  });
});
