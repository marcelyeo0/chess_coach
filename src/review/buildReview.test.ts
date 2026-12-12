import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import { gameFens } from '../chess/game';
import { createBook } from '../openings/book';
import { positionKey } from '../openings/positionKey';
import { buildReview, terminalEval, type PositionEval } from './buildReview';

function play(...sans: string[]) {
  const chess = new Chess();
  for (const san of sans) chess.move(san);
  const history = chess.history({ verbose: true });
  return { history, fens: gameFens(history, chess.fen()) };
}

const cp = (
  value: number,
  best: string | null = null,
  second: number | null = null,
): PositionEval => ({
  best,
  score: { kind: 'cp', value },
  second: second === null ? null : { kind: 'cp', value: second },
});

describe('terminalEval', () => {
  it('scores checkmate for the winner and stalemate as equal', () => {
    const mate = play('f3', 'e5', 'g4', 'Qh4#');
    expect(terminalEval(mate.fens.at(-1)!)!.score).toEqual({ kind: 'mate', value: -1 });
    expect(terminalEval('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1')!.score).toEqual({ kind: 'cp', value: 0 });
    expect(terminalEval(mate.fens[0]!)).toBeNull();
  });
});

describe('buildReview', () => {
  it('classifies each move from the evaluations', () => {
    const { history, fens } = play('e4', 'e5', 'Qh5', 'g6');
    const review = buildReview(
      fens,
      history,
      [cp(30, 'e2e4'), cp(30, 'e7e5'), cp(25, 'g1f3'), cp(0, 'b8c6'), cp(20, 'h5e5')],
      { book: null, depth: 12 },
    );
    expect(review.moves.map((m) => m.cls)).toEqual(['best', 'best', 'good', 'good']);
    expect(review.moves[2]!.bestSan).toBe('Nf3');
    expect(review.moves[0]!.loss).toBe(0);
    expect(review.evals).toHaveLength(5);
    expect(review.accuracy.w).toBeGreaterThan(90);
  });

  it('marks book moves as theory and blunders by win% loss', () => {
    const { history, fens } = play('e4', 'e5', 'Qh5', 'Nc6', 'Qxf7+');
    const book = createBook({
      names: [['C20', "King's Pawn Game"]],
      positions: { [positionKey(fens[1]!)]: -1, [positionKey(fens[2]!)]: 0 },
    });
    const review = buildReview(
      fens,
      history,
      [cp(30), cp(30), cp(30, 'g1f3'), cp(0, 'g7g6'), cp(50, 'h5e5'), cp(-900, 'e8f7')],
      { book, depth: 12 },
    );
    expect(review.moves[0]!.cls).toBe('book');
    expect(review.moves[1]!.cls).toBe('book');
    expect(review.moves[4]!.cls).toBe('blunder');
    expect(review.accuracy.b).toBeGreaterThan(review.accuracy.w!);
  });
});
