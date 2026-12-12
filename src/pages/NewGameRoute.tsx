import { useMemo } from 'react';
import { formatEur } from '../api/format';
import { saveGame } from '../game/persistence';
import type { GameMode } from '../game/settings';
import { useEstimates } from '../usage/useEstimates';
import { NewGamePage } from './NewGamePage';

/** New game screen with the estimated costs coming from the server. */
export function NewGameRoute() {
  const estimates = useEstimates();
  const costs = useMemo<Partial<Record<GameMode, string>>>(() => {
    if (estimates === null) return {};
    if (estimates === 'error') return { coach: 'Coût indisponible', test: 'Coût indisponible' };
    return {
      coach: `≈ ${formatEur(estimates.perCoachCallEur)} / coup`,
      test: `≈ ${formatEur(estimates.reviewEur)} / revue`,
    };
  }, [estimates]);
  return (
    <NewGamePage costs={costs} onCreate={(record) => void saveGame(record, { immediate: true })} />
  );
}
