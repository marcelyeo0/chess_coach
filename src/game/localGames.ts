import type { GameRecord } from './record';

const KEY = 'coach64.games';

function readAll(storage: Storage): Record<string, GameRecord> {
  try {
    const parsed: unknown = JSON.parse(storage.getItem(KEY) ?? '{}');
    return typeof parsed === 'object' && parsed !== null
      ? (parsed as Record<string, GameRecord>)
      : {};
  } catch {
    return {};
  }
}

/** Local copy of games, so a game survives a reload even when the server is down. */
export function saveLocalGame(record: GameRecord, storage: Storage = localStorage): void {
  try {
    const all = readAll(storage);
    all[record.id] = record;
    storage.setItem(KEY, JSON.stringify(all));
  } catch {
    // Storage full or unavailable: the server copy remains.
  }
}

export function getLocalGame(id: string, storage: Storage = localStorage): GameRecord | null {
  return readAll(storage)[id] ?? null;
}

export function listLocalGames(storage: Storage = localStorage): GameRecord[] {
  return Object.values(readAll(storage)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
