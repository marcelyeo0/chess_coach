import { Chess } from 'chess.js';
import { applyUci, numberedSan, type Color } from '../chess/game';
import type { PvLine } from '../engine/engine';
import { formatScore, type Score } from '../engine/uci';
import type { Opening, OpeningBook } from '../openings/book';

/** Plies shown per scenario (the spec asks for 5 to 7). */
export const SCENARIO_PLIES = 6;

export interface ScenarioStep {
  uci: string;
  /** English SAN, as sent to the LLM. */
  san: string;
  /** French numbered notation: "3. Fc4", "3… Fc5". */
  label: string;
  from: string;
  to: string;
  mover: Color;
  fenBefore: string;
  fenAfter: string;
}

export interface ScenarioLine {
  index: number;
  steps: ScenarioStep[];
  /** White point of view. */
  score: Score;
  evalText: string;
  /** Deepest named book position reached by the line, if any. */
  opening: Opening | null;
}

/** Index of a ply in the game, from the FEN move counters. */
export function plyOf(fen: string): number {
  const [, turn, , , , fullmove] = fen.split(' ');
  return (Number(fullmove ?? '1') - 1) * 2 + (turn === 'b' ? 1 : 0);
}

/** Turns Stockfish MultiPV lines into playable scenario lines of a few plies. */
export function buildScenarioLines(
  fen: string,
  lines: readonly PvLine[],
  { plies = SCENARIO_PLIES, book = null }: { plies?: number; book?: OpeningBook | null } = {},
): ScenarioLine[] {
  const startPly = plyOf(fen);
  return lines
    .slice()
    .sort((a, b) => a.multipv - b.multipv)
    .map((line, index) => {
      const chess = new Chess(fen);
      const steps: ScenarioStep[] = [];
      let opening: Opening | null = null;
      for (const uci of line.pv.slice(0, plies)) {
        const fenBefore = chess.fen();
        const move = applyUci(chess, uci);
        if (!move) break;
        const fenAfter = chess.fen();
        steps.push({
          uci,
          san: move.san,
          label: numberedSan(startPly + steps.length, move.san),
          from: move.from,
          to: move.to,
          mover: move.color,
          fenBefore,
          fenAfter,
        });
        opening = book?.lookup(fenAfter) ?? opening;
      }
      return {
        index,
        steps,
        score: line.scoreWhite,
        evalText: formatScore(line.scoreWhite),
        opening,
      };
    })
    .filter((line) => line.steps.length > 0);
}
