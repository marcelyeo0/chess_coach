import { describe, expect, it } from 'vitest';
import { StockfishEngine, type WorkerLike } from './engine';

/** Scripted stand-in for the Stockfish worker. */
class FakeWorker implements WorkerLike {
  onmessage: ((event: { data: unknown }) => void) | null = null;
  sent: string[] = [];
  private pendingBest: string | null = null;

  constructor(private readonly script: { info: string[]; best: string }) {}

  private emit(line: string) {
    setTimeout(() => this.onmessage?.({ data: line }), 0);
  }

  postMessage(message: string) {
    this.sent.push(message);
    if (message === 'uci') {
      this.emit('id name Fake');
      this.emit('option name UCI_Elo type spin default 1320 min 1320 max 3190');
      this.emit('uciok');
    } else if (message === 'isready') {
      this.emit('readyok');
    } else if (message.startsWith('go')) {
      for (const line of this.script.info) this.emit(line);
      this.pendingBest = this.script.best;
      if (!message.includes('infinite')) {
        this.emit(this.pendingBest);
        this.pendingBest = null;
      }
    } else if (message === 'stop' && this.pendingBest) {
      this.emit(this.pendingBest);
      this.pendingBest = null;
    }
  }

  terminate() {}
}

const BLACK_TO_MOVE = 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1';

describe('StockfishEngine', () => {
  it('reads engine options during init', async () => {
    const engine = new StockfishEngine(new FakeWorker({ info: [], best: 'bestmove e2e4' }));
    await engine.init();
    expect(engine.options.get('UCI_Elo')?.min).toBe(1320);
  });

  it('collects multipv lines and converts scores to White point of view', async () => {
    const worker = new FakeWorker({
      info: [
        'info depth 10 multipv 1 score cp 25 pv e7e5 g1f3',
        'info depth 10 multipv 2 score cp 10 pv c7c5',
        'info depth 11 multipv 1 score cp 30 pv e7e5 g1f3 b8c6',
      ],
      best: 'bestmove e7e5 ponder g1f3',
    });
    const engine = new StockfishEngine(worker);
    await engine.init();
    const updates: number[] = [];
    const result = await engine.analyse(
      { fen: BLACK_TO_MOVE, depth: 11, multipv: 2 },
      { onUpdate: (p) => updates.push(p.lines.length) },
    );
    expect(worker.sent).toContain('setoption name MultiPV value 2');
    expect(worker.sent).toContain(`position fen ${BLACK_TO_MOVE}`);
    expect(worker.sent).toContain('go depth 11');
    expect(result.bestmove).toBe('e7e5');
    expect(result.depth).toBe(11);
    expect(result.lines.map((l) => l.multipv)).toEqual([1, 2]);
    expect(result.lines[0]?.pv).toEqual(['e7e5', 'g1f3', 'b8c6']);
    expect(result.lines[0]?.scoreWhite).toEqual({ kind: 'cp', value: -30 });
    expect(updates.length).toBe(3);
  });

  it('runs searches one after the other', async () => {
    const worker = new FakeWorker({
      info: ['info depth 5 score cp 0 pv a2a3'],
      best: 'bestmove a2a3',
    });
    const engine = new StockfishEngine(worker);
    const [a, b] = await Promise.all([
      engine.analyse({ fen: BLACK_TO_MOVE, depth: 5 }),
      engine.analyse({ fen: BLACK_TO_MOVE, depth: 6 }),
    ]);
    expect(a.bestmove).toBe('a2a3');
    expect(b.bestmove).toBe('a2a3');
    const gos = worker.sent.filter((m) => m.startsWith('go'));
    expect(gos).toEqual(['go depth 5', 'go depth 6']);
  });

  it('skips a search whose signal is already aborted', async () => {
    const worker = new FakeWorker({ info: [], best: 'bestmove a2a3' });
    const engine = new StockfishEngine(worker);
    const controller = new AbortController();
    controller.abort();
    const result = await engine.analyse({ fen: BLACK_TO_MOVE }, { signal: controller.signal });
    expect(result.bestmove).toBeNull();
    expect(worker.sent.some((m) => m.startsWith('go'))).toBe(false);
  });
});
