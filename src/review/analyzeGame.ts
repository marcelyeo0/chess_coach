import type { StockfishEngine } from '../engine/engine';
import { terminalEval, type PositionEval } from './buildReview';

export interface AnalyzeOptions {
  depth: number;
  signal?: AbortSignal;
  /** Called after each position with the number of positions done. */
  onProgress?: (done: number, total: number) => void;
}

/** Evaluates every position of a game with Stockfish (MultiPV 2, for "forced" moves). */
export async function analyzeGame(
  engine: Pick<StockfishEngine, 'analyse'>,
  fens: readonly string[],
  { depth, signal, onProgress }: AnalyzeOptions,
): Promise<PositionEval[]> {
  const evals: PositionEval[] = [];
  for (const fen of fens) {
    if (signal?.aborted) throw new DOMException('Analyse annulée', 'AbortError');
    const terminal = terminalEval(fen);
    if (terminal) {
      evals.push(terminal);
    } else {
      const result = await engine.analyse({ fen, depth, multipv: 2 }, { signal });
      const [first, second] = result.lines;
      evals.push({
        best: result.bestmove,
        score: first?.scoreWhite ?? { kind: 'cp', value: 0 },
        second: second?.scoreWhite ?? null,
      });
    }
    onProgress?.(evals.length, fens.length);
  }
  return evals;
}
