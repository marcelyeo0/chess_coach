import { useEffect, useState } from 'react';
import type { AnalysisResult, StockfishEngine } from '../engine/engine';

export interface LiveAnalysis {
  /** Latest result for the current position (partial while searching). */
  result: AnalysisResult | null;
  /** True once the requested depth has been reached for the current position. */
  done: boolean;
  /** Final results of every position analysed so far, by FEN. */
  finals: ReadonlyMap<string, AnalysisResult>;
}

/** Analyses `fen` with MultiPV, restarting whenever the position changes. */
export function useLiveAnalysis(
  engine: StockfishEngine | null,
  fen: string | null,
  { depth, multipv, enabled = true }: { depth: number; multipv: number; enabled?: boolean },
): LiveAnalysis {
  const [state, setState] = useState<Omit<LiveAnalysis, 'finals'> & { fen: string | null }>({
    fen: null,
    result: null,
    done: false,
  });
  const [finals, setFinals] = useState<ReadonlyMap<string, AnalysisResult>>(() => new Map());

  useEffect(() => {
    if (!engine || !fen || !enabled) return;
    const controller = new AbortController();
    engine
      .analyse(
        { fen, depth, multipv },
        {
          signal: controller.signal,
          onUpdate: (partial) => {
            if (!controller.signal.aborted) setState({ fen, result: partial, done: false });
          },
        },
      )
      .then((final) => {
        if (controller.signal.aborted) return;
        setState({ fen, result: final, done: true });
        setFinals((current) => new Map(current).set(fen, final));
      })
      .catch((error: unknown) => console.error('Analyse impossible', error));
    return () => controller.abort();
  }, [depth, enabled, engine, fen, multipv]);

  // Never expose a result that belongs to a previous position.
  if (state.fen !== fen) {
    const known = fen ? finals.get(fen) : undefined;
    return { result: known ?? null, done: Boolean(known), finals };
  }
  return { result: state.result, done: state.done, finals };
}
