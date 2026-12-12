import { Navigate } from 'react-router';
import { listLocalGames } from '../game/localGames';
import { gamePath } from '../game/record';
import type { GameMode } from '../game/settings';

/** "/play" and "/test" without id: reopen the last unfinished game of that mode. */
export function ResumeGame({ mode }: { mode: GameMode }) {
  const game = listLocalGames().find((g) => g.mode === mode && g.result === null);
  return <Navigate to={game ? gamePath(game) : `/new?mode=${mode}`} replace />;
}
