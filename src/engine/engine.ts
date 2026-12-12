import {
  goCommand,
  parseBestMove,
  parseInfo,
  parseOption,
  positionCommand,
  toWhitePov,
  type Score,
  type UciOption,
} from './uci';

/** The part of a Web Worker the engine needs (lets tests inject a fake). */
export interface WorkerLike {
  postMessage(message: string): void;
  terminate(): void;
  onmessage: ((event: { data: unknown }) => void) | null;
}

export interface PvLine {
  multipv: number;
  depth: number;
  /** Side-to-move point of view, as sent by the engine. */
  score: Score;
  /** White point of view. */
  scoreWhite: Score;
  pv: string[];
}

export interface AnalysisResult {
  fen: string;
  bestmove: string | null;
  depth: number;
  /** Sorted by rank (multipv 1 first). */
  lines: PvLine[];
}

export interface AnalyseRequest {
  fen: string;
  depth?: number;
  movetime?: number;
  multipv?: number;
}

export interface AnalyseOptions {
  onUpdate?: (partial: AnalysisResult) => void;
  signal?: AbortSignal;
}

type Listener = (line: string) => void;

export class StockfishEngine {
  readonly options = new Map<string, UciOption>();
  private readonly listeners = new Set<Listener>();
  private queue: Promise<unknown> = Promise.resolve();
  private multipv = 1;
  private initialized: Promise<void> | null = null;

  constructor(private readonly worker: WorkerLike) {
    worker.onmessage = (event) => {
      const text = String(event.data);
      for (const line of text.split('\n')) {
        if (line) for (const listener of [...this.listeners]) listener(line);
      }
    };
  }

  private send(command: string) {
    this.worker.postMessage(command);
  }

  private waitFor(predicate: (line: string) => boolean, onLine?: Listener): Promise<string> {
    return new Promise((resolve) => {
      const listener: Listener = (line) => {
        onLine?.(line);
        if (predicate(line)) {
          this.listeners.delete(listener);
          resolve(line);
        }
      };
      this.listeners.add(listener);
    });
  }

  /** Runs jobs one at a time: UCI engines handle a single search at once. */
  private run<T>(job: () => Promise<T>): Promise<T> {
    const result = this.queue.then(job, job);
    this.queue = result.catch(() => undefined);
    return result;
  }

  init(): Promise<void> {
    this.initialized ??= this.run(async () => {
      const done = this.waitFor(
        (line) => line === 'uciok',
        (line) => {
          const option = parseOption(line);
          if (option) this.options.set(option.name, option);
        },
      );
      this.send('uci');
      await done;
      await this.readyUnqueued();
    });
    return this.initialized;
  }

  private async readyUnqueued() {
    const ready = this.waitFor((line) => line === 'readyok');
    this.send('isready');
    await ready;
  }

  setOption(name: string, value: string | number | boolean): Promise<void> {
    return this.run(async () => {
      this.send(`setoption name ${name} value ${String(value)}`);
      if (name === 'MultiPV') this.multipv = Number(value);
      await this.readyUnqueued();
    });
  }

  newGame(): Promise<void> {
    return this.run(async () => {
      this.send('ucinewgame');
      await this.readyUnqueued();
    });
  }

  analyse(
    request: AnalyseRequest,
    { onUpdate, signal }: AnalyseOptions = {},
  ): Promise<AnalysisResult> {
    return this.run(async () => {
      const turn = request.fen.split(' ')[1] === 'b' ? 'b' : 'w';
      const wanted = request.multipv ?? 1;
      if (wanted !== this.multipv) {
        this.send(`setoption name MultiPV value ${wanted}`);
        this.multipv = wanted;
      }
      const lines = new Map<number, PvLine>();
      let depth = 0;
      const snapshot = (bestmove: string | null): AnalysisResult => ({
        fen: request.fen,
        bestmove,
        depth,
        lines: [...lines.values()].sort((a, b) => a.multipv - b.multipv),
      });

      if (signal?.aborted) return snapshot(null);

      const finished = this.waitFor(
        (line) => line.startsWith('bestmove'),
        (line) => {
          const info = parseInfo(line);
          if (!info || info.bound) return;
          depth = Math.max(depth, info.depth);
          lines.set(info.multipv, {
            multipv: info.multipv,
            depth: info.depth,
            score: info.score,
            scoreWhite: toWhitePov(info.score, turn),
            pv: info.pv,
          });
          onUpdate?.(snapshot(null));
        },
      );
      const onAbort = () => this.send('stop');
      signal?.addEventListener('abort', onAbort, { once: true });
      this.send(positionCommand(request.fen));
      this.send(goCommand({ depth: request.depth, movetime: request.movetime }));
      const last = await finished;
      signal?.removeEventListener('abort', onAbort);
      const best = parseBestMove(last)?.best ?? null;
      return snapshot(best ?? lines.get(1)?.pv[0] ?? null);
    });
  }

  /** Stops the running search; its promise resolves with what was found so far. */
  stop() {
    this.send('stop');
  }

  terminate() {
    this.listeners.clear();
    this.worker.terminate();
  }
}

export const ENGINE_URL = '/engine/stockfish-19-lite-single.js';

/** Starts Stockfish (WASM, single-threaded lite build) in a Web Worker. */
export function createBrowserEngine(): StockfishEngine {
  const worker = new Worker(ENGINE_URL);
  return new StockfishEngine(worker as unknown as WorkerLike);
}
