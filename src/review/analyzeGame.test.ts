import { Chess } from 'chess.js';
import { describe, expect, it, vi } from 'vitest';
import type { AnalysisResult } from '../engine/engine';
import { analyzeGame } from './analyzeGame';

function fakeEngine() {
  return {
    analyse: vi.fn(({ fen }: { fen: string }): Promise<AnalysisResult> =>
      Promise.resolve({
        fen,
        bestmove: 'e2e4',
        depth: 10,
        lines: [
          {
            multipv: 1,
            depth: 10,
            score: { kind: 'cp', value: 20 },
            scoreWhite: { kind: 'cp', value: 20 },
            pv: ['e2e4'],
          },
          {
            multipv: 2,
            depth: 10,
            score: { kind: 'cp', value: 5 },
            scoreWhite: { kind: 'cp', value: 5 },
            pv: ['d2d4'],
          },
        ],
      }),
    ),
  };
}

describe('analyzeGame', () => {
  it('analyses each position with MultiPV 2 and reports progress', async () => {
    const engine = fakeEngine();
    const progress = vi.fn();
    const chess = new Chess();
    const fens = [chess.fen()];
    chess.move('f3');
    fens.push(chess.fen());
    const evals = await analyzeGame(engine, fens, { depth: 10, onProgress: progress });
    expect(evals[0]).toEqual({
      best: 'e2e4',
      score: { kind: 'cp', value: 20 },
      second: { kind: 'cp', value: 5 },
    });
    expect(engine.analyse).toHaveBeenCalledWith(
      expect.objectContaining({ depth: 10, multipv: 2 }),
      expect.anything(),
    );
    expect(progress).toHaveBeenLastCalledWith(2, 2);
  });

  it('skips the engine on final positions and stops when aborted', async () => {
    const engine = fakeEngine();
    const mate = 'rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3';
    const evals = await analyzeGame(engine, [mate], { depth: 10 });
    expect(evals[0]!.score).toEqual({ kind: 'mate', value: -1 });
    expect(engine.analyse).not.toHaveBeenCalled();

    const controller = new AbortController();
    controller.abort();
    await expect(
      analyzeGame(engine, [mate], { depth: 10, signal: controller.signal }),
    ).rejects.toThrow();
  });
});
