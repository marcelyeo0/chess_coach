import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import type { PvLine } from '../engine/engine';
import { createBook } from '../openings/book';
import { positionKey } from '../openings/positionKey';
import { buildScenarioLines, plyOf } from './lines';

const FEN = 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3';

function pv(multipv: number, moves: string[], cp = 30): PvLine {
  return {
    multipv,
    depth: 18,
    score: { kind: 'cp', value: cp },
    scoreWhite: { kind: 'cp', value: cp },
    pv: moves,
  };
}

describe('plyOf', () => {
  it('counts plies from the FEN move counters', () => {
    expect(plyOf(FEN)).toBe(4);
    expect(plyOf('8/8/8/8/8/8/8/8 b - - 0 1')).toBe(1);
  });
});

describe('buildScenarioLines', () => {
  it('truncates lines, numbers moves in French and keeps positions', () => {
    const lines = buildScenarioLines(FEN, [
      pv(2, ['f1b5', 'a7a6']),
      pv(1, ['f1c4', 'f8c5', 'c2c3', 'g8f6', 'd2d4', 'e5d4', 'c3d4', 'c5b4'], 40),
    ]);
    expect(lines).toHaveLength(2);
    const [first] = lines;
    expect(first!.steps).toHaveLength(6);
    expect(first!.steps.map((s) => s.label).slice(0, 2)).toEqual(['3. Fc4', '3… Fc5']);
    expect(first!.steps[0]).toMatchObject({ from: 'f1', to: 'c4', mover: 'w', fenBefore: FEN });
    expect(first!.evalText).toBe('+0.4');
    expect(lines[1]!.steps[0]!.san).toBe('Bb5');
  });

  it('stops at the first illegal move and drops empty lines', () => {
    const lines = buildScenarioLines(FEN, [pv(1, ['f1c4', 'a1a8']), pv(2, ['h1h8'])]);
    expect(lines).toHaveLength(1);
    expect(lines[0]!.steps).toHaveLength(1);
  });

  it('names the line after the deepest book position it reaches', () => {
    const chess = new Chess(FEN);
    chess.move('Bc4');
    const book = createBook({
      names: [['C50', 'Italian Game']],
      positions: { [positionKey(chess.fen())]: 0 },
    });
    const [line] = buildScenarioLines(FEN, [pv(1, ['f1c4', 'f8c5'])], { book });
    expect(line!.opening).toEqual({ eco: 'C50', name: 'Italian Game' });
  });
});
