import { useEffect, useState } from 'react';
import { api, type UsageResponse } from '../api/client';

export interface UsageState {
  data: UsageResponse | null;
  error: string | null;
}

/** Usage totals from the server; reloads when `refreshKey` changes. */
export function useUsage(gameId: string | undefined, refreshKey: unknown = 0): UsageState {
  const [state, setState] = useState<UsageState>({ data: null, error: null });
  useEffect(() => {
    let cancelled = false;
    api
      .usage(gameId)
      .then((data) => {
        if (!cancelled) setState({ data, error: null });
      })
      .catch(() => {
        if (!cancelled) setState((s) => ({ data: s.data, error: 'Serveur indisponible' }));
      });
    return () => {
      cancelled = true;
    };
  }, [gameId, refreshKey]);
  return state;
}
