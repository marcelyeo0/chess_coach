import { Chess, type Move } from 'chess.js';
import type { ReviewAnalysis, ReviewMove } from '../../shared/review';
import { winPercentFor } from '../analysis/winPercent';
import type { Score } from '../engine/uci';
import { bookDepth, type OpeningBook } from '../openings/book';
import { sideAccuracy } from './accuracy';
import { classifyMove, winLoss } from './classify';

/** Engine verdict on one position. Scores are from White's point of view. */
export interface PositionEval {
  /** Engine's first choice (UCI); null in a final position. */
  best: string | null;
  score: Score;
  /** Score after the engine's second choice, when there is one. */
  second: Score | null;
}

/** Evaluation of a position where the game is over (no engine needed). */
export function terminalEval(fen: string): PositionEval | null {
  const chess = new Chess(fen);
  if (chess.isCheckmate()) {
    // The side to move is mated.
    return {
      best: null,
      score: { kind: 'mate', value: chess.turn() === 'w' ? -1 : 1 },
      second: null,
    };
  }
  if (chess.isDraw() || chess.isStalemate()) {
    return { best: null, score: { kind: 'cp', value: 0 }, second: null };
  }
  return null;
}

function sanOf(fen: string, uci: string | null): string | null {
  if (!uci) return null;
  try {
    return (
      new Chess(fen).move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] }).san ??
      null
    );
  } catch {
    return null;
  }
}

/**
 * Classifies every move of a game from the evaluation of each position.
 * `fens[i]` is the position before move i, `evals[i]` its evaluation.
 */
export function buildReview(
  fens: readonly string[],
  moves: readonly Move[],
  evals: readonly PositionEval[],
  { book, depth }: { book: OpeningBook | null; depth: number },
): ReviewAnalysis {
  const inBookPlies = book ? bookDepth(book, fens.slice(1)) : 0;
  const reviewed: ReviewMove[] = moves.map((move, ply) => {
    const before = evals[ply]!;
    const after = evals[ply + 1]!;
    const fen = fens[ply]!;
    const mover = move.color;
    const uci = `${move.from}${move.to}${move.promotion ?? ''}`;
    const facts = {
      played: uci,
      best: before.best,
      winBefore: winPercentFor(before.score, mover),
      winAfter: winPercentFor(after.score, mover),
      winSecond: before.second ? winPercentFor(before.second, mover) : null,
      legalMoves: new Chess(fen).moves().length,
      inBook: ply < inBookPlies,
    };
    // The best move loses nothing by definition (engine noise between depths aside).
    const loss = facts.best === uci ? 0 : winLoss(facts);
    return {
      ply,
      san: move.san,
      uci,
      mover,
      best: before.best,
      bestSan: sanOf(fen, before.best),
      cls: classifyMove(facts),
      loss,
      evalBefore: before.score,
      evalAfter: after.score,
    };
  });

  const lossesOf = (color: 'w' | 'b') =>
    reviewed.filter((m) => m.mover === color).map((m) => m.loss);
  return {
    version: 1,
    depth,
    evals: evals.map((e) => e.score),
    moves: reviewed,
    accuracy: { w: sideAccuracy(lossesOf('w')), b: sideAccuracy(lossesOf('b')) },
  };
}
