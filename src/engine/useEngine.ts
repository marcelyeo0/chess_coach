import { useEffect, useState } from 'react';
import { createBrowserEngine, type StockfishEngine } from './engine';

/**
 * Starts a Stockfish worker for the lifetime of the component.
 * Returns null until the engine has answered `uciok`/`readyok`.
 */
export function useEngine(
  setup?: (engine: StockfishEngine) => Promise<void>,
): StockfishEngine | null {
  const [engine, setEngine] = useState<StockfishEngine | null>(null);

  useEffect(() => {
    if (typeof Worker === 'undefined') return;
    let cancelled = false;
    const instance = createBrowserEngine();
    instance
      .init()
      .then(() => setup?.(instance))
      .then(() => {
        if (!cancelled) setEngine(instance);
      })
      .catch((error: unknown) => console.error('Stockfish ne démarre pas', error));
    return () => {
      cancelled = true;
      instance.terminate();
    };
    // The setup runs once per engine instance.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return engine;
}
