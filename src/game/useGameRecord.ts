import { useEffect, useState } from 'react';
import { getLocalGame } from './localGames';
import type { GameRecord } from './record';

export type RecordState =
  { status: 'loading' } | { status: 'missing' } | { status: 'ready'; record: GameRecord };

/** Loads a game: local copy first, then the server (when a fetcher is given). */
export function useGameRecord(
  id: string | undefined,
  fetchRemote?: (id: string) => Promise<GameRecord | null>,
): RecordState {
  const [state, setState] = useState<RecordState>(() => {
    if (!id) return { status: 'missing' };
    const local = getLocalGame(id);
    return local ? { status: 'ready', record: local } : { status: 'loading' };
  });
  const [loadedId, setLoadedId] = useState(id);

  if (loadedId !== id) {
    setLoadedId(id);
    const local = id ? getLocalGame(id) : null;
    setState(
      local
        ? { status: 'ready', record: local }
        : id
          ? { status: 'loading' }
          : { status: 'missing' },
    );
  }

  useEffect(() => {
    if (!id || state.status !== 'loading') return;
    let cancelled = false;
    const load = fetchRemote ? fetchRemote(id) : Promise.resolve(null);
    load
      .catch(() => null)
      .then((record) => {
        if (!cancelled) setState(record ? { status: 'ready', record } : { status: 'missing' });
      });
    return () => {
      cancelled = true;
    };
  }, [fetchRemote, id, state.status]);

  return state;
}
