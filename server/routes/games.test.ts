import { describe, expect, it } from 'vitest';
import { createApp } from '../app';
import { json, testContext } from '../test/testContext';

const game = {
  id: 'g1',
  mode: 'coach',
  botId: 'roi',
  playerColor: 'b',
  cadence: null,
  createdAt: '2026-12-12T10:00:00.000Z',
  pgn: '1. d4',
  result: null,
  endReason: null,
  endedAt: null,
};

const put = (app: ReturnType<typeof createApp>, id: string, body: unknown) =>
  app.request(`/api/games/${id}`, {
    method: 'PUT',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json' },
  });

describe('games routes', () => {
  it('stores and returns games', async () => {
    const app = createApp(testContext().ctx);
    expect((await put(app, 'g1', game)).status).toBe(200);
    expect(await json(app.request('/api/games/g1'))).toEqual(game);
    expect(await json(app.request('/api/games'))).toHaveLength(1);
    expect((await app.request('/api/games/nope')).status).toBe(404);
  });

  it('rejects invalid games and id mismatches', async () => {
    const app = createApp(testContext().ctx);
    expect((await put(app, 'g1', { ...game, botId: 'magnus' })).status).toBe(400);
    expect((await put(app, 'other', game)).status).toBe(400);
  });
});
