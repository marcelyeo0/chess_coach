import { describe, expect, it } from 'vitest';
import { createApp } from '../app';
import { upsertGame } from '../repos/games';
import { json, testContext } from '../test/testContext';

const analysis = {
  version: 1,
  depth: 12,
  evals: [{ kind: 'cp', value: 20 }],
  moves: [],
  accuracy: { w: null, b: null },
};

const explain = {
  playerColor: 'w',
  playerRating: 1200,
  botName: 'Bot Fou',
  result: 'Nulle',
  opening: null,
  moves: '1. e4',
  toExplain: [],
};

function setup(answers?: unknown[]) {
  const { ctx } = testContext(answers);
  upsertGame(ctx.db, 'me', {
    id: 'g1',
    mode: 'test',
    botId: 'fou',
    playerColor: 'w',
    cadence: null,
    createdAt: '2026-12-12T10:00:00.000Z',
    pgn: '1. e4',
    result: '1/2-1/2',
    endReason: 'agreement',
    endedAt: '2026-12-12T10:10:00.000Z',
  });
  return createApp(ctx);
}

const send = (app: ReturnType<typeof createApp>, method: string, path: string, body: unknown) =>
  app.request(path, {
    method,
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json' },
  });

describe('reviews routes', () => {
  it('stores the analysis and returns it with the review cost', async () => {
    const app = setup();
    expect(await json(app.request('/api/reviews/g1'))).toEqual({
      analysis: null,
      explanations: null,
      costEur: 0,
    });
    expect((await send(app, 'PUT', '/api/reviews/g1/analysis', analysis)).status).toBe(200);
    expect((await json(app.request('/api/reviews/g1'))).analysis).toEqual(analysis);
    expect((await send(app, 'PUT', '/api/reviews/g1/analysis', { version: 2 })).status).toBe(400);
  });

  it('explains once and reports the total review cost', async () => {
    const app = setup([{ summary: 'Partie calme.', moves: [] }]);
    const first = await json(send(app, 'POST', '/api/reviews/g1/explain', explain));
    expect(first.explanations.summary).toBe('Partie calme.');
    expect(first.totalCostEur).toBeGreaterThan(0);
    const again = await json(send(app, 'POST', '/api/reviews/g1/explain', explain));
    expect(again.cached).toBe(true);
    expect(again.totalCostEur).toBe(first.totalCostEur);
  });

  it('answers 404 for unknown games', async () => {
    const app = setup();
    expect((await app.request('/api/reviews/nope')).status).toBe(404);
  });
});
