// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api, ApiError } from '../api/client';
import { saveLocalGame } from './localGames';
import { listGames, loadGame, saveGame } from './persistence';
import type { GameRecord } from './record';

vi.mock('../api/client', async (importOriginal) => {
  const original: object = await importOriginal();
  return {
    ...original,
    api: { games: vi.fn(), game: vi.fn(), saveGame: vi.fn() },
  };
});

const record = (id: string, createdAt: string, pgn = ''): GameRecord => ({
  id,
  mode: 'test',
  botId: 'fou',
  playerColor: 'w',
  cadence: null,
  createdAt,
  pgn,
  result: null,
  endReason: null,
  endedAt: null,
});

describe('game persistence', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(api.games).mockReset();
    vi.mocked(api.game).mockReset();
    vi.mocked(api.saveGame).mockReset().mockResolvedValue(record('x', ''));
  });

  it('merges server and local games, local copies winning', async () => {
    saveLocalGame(record('a', '2026-12-01', '1. e4'));
    vi.mocked(api.games).mockResolvedValue([record('a', '2026-12-01'), record('b', '2026-12-03')]);
    const games = await listGames();
    expect(games.map((g) => g.id)).toEqual(['b', 'a']);
    expect(games[1]!.pgn).toBe('1. e4');
  });

  it('works offline', async () => {
    saveLocalGame(record('a', '2026-12-01'));
    vi.mocked(api.games).mockRejectedValue(new Error('offline'));
    expect(await listGames()).toHaveLength(1);
  });

  it('loads from the server when there is no local copy', async () => {
    vi.mocked(api.game).mockResolvedValue(record('r', '2026-12-01'));
    expect((await loadGame('r'))?.id).toBe('r');
    vi.mocked(api.game).mockRejectedValue(new ApiError(404, 'Partie introuvable'));
    expect(await loadGame('missing')).toBeNull();
  });

  it('saves locally and sends immediately when asked', async () => {
    await saveGame(record('s', '2026-12-01'), { immediate: true });
    expect(api.saveGame).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem('coach64.games')).toContain('"s"');
  });
});
