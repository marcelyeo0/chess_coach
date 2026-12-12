import { api, ApiError } from '../api/client';
import { getLocalGame, listLocalGames, saveLocalGame } from './localGames';
import type { GameRecord } from './record';

const pending = new Map<string, number>();
const SERVER_DELAY_MS = 800;

/** Saves locally right away, then on the server (debounced: one request per burst of moves). */
export function saveGame(record: GameRecord, { immediate = false } = {}): Promise<void> {
  saveLocalGame(record);
  const previous = pending.get(record.id);
  if (previous) window.clearTimeout(previous);
  return new Promise((resolve) => {
    const send = () => {
      pending.delete(record.id);
      api
        .saveGame(record)
        .catch((error: unknown) => console.warn('Partie gardée localement', error))
        .finally(resolve);
    };
    if (immediate) send();
    else pending.set(record.id, window.setTimeout(send, SERVER_DELAY_MS));
  });
}

/** Local copy first (may be newer), then the server. */
export async function loadGame(id: string): Promise<GameRecord | null> {
  const local = getLocalGame(id);
  if (local) return local;
  try {
    return await api.game(id);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

/** Every game known locally or on the server, newest first. Local copies win. */
export async function listGames(): Promise<GameRecord[]> {
  const local = listLocalGames();
  let remote: GameRecord[] = [];
  try {
    remote = await api.games();
  } catch {
    // Offline: local games only.
  }
  const byId = new Map<string, GameRecord>();
  for (const game of remote) byId.set(game.id, game);
  for (const game of local) byId.set(game.id, game);
  return [...byId.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
