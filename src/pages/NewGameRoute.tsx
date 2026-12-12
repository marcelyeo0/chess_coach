import { useEffect, useState } from 'react';
import { api } from '../api/client';
import { formatEur } from '../api/format';
import { saveGame } from '../game/persistence';
import type { GameMode } from '../game/settings';
import { NewGamePage } from './NewGamePage';

/** New game screen with the estimated costs coming from the server. */
export function NewGameRoute() {
  const [costs, setCosts] = useState<Partial<Record<GameMode, string>>>({});
  useEffect(() => {
    let cancelled = false;
    api
      .estimates()
      .then((e) => {
        if (cancelled) return;
        setCosts({
          coach: `≈ ${formatEur(e.perCoachCallEur)} / coup`,
          test: `≈ ${formatEur(e.reviewEur)} / revue`,
        });
      })
      .catch(() => {
        if (!cancelled) setCosts({ coach: 'Coût indisponible', test: 'Coût indisponible' });
      });
    return () => {
      cancelled = true;
    };
  }, []);
  return (
    <NewGamePage costs={costs} onCreate={(record) => void saveGame(record, { immediate: true })} />
  );
}
