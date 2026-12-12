import { beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../app';
import { clearCoachMemoryCache } from '../coach/service';
import { json, testContext } from '../test/testContext';

const body = {
  gameId: 'g1',
  fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1',
  playerColor: 'b',
  playerRating: 1200,
  opening: null,
  lines: [{ san: ['e5'], eval: '+0.3' }],
};

function post(app: ReturnType<typeof createApp>, payload: unknown) {
  return app.request('/api/coach', {
    method: 'POST',
    body: JSON.stringify(payload),
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('POST /api/coach', () => {
  beforeEach(() => clearCoachMemoryCache());

  it('returns explanations', async () => {
    const { ctx } = testContext([
      {
        scenarios: [
          { name: 'Symétrie', tag: 'centre', risk: '', steps: [{ san: 'e5', note: 'n' }] },
        ],
      },
    ]);
    const res = await post(createApp(ctx), body);
    expect(res.status).toBe(200);
    expect((await json(res)).explanations[0].name).toBe('Symétrie');
  });

  it('rejects invalid requests', async () => {
    const { ctx } = testContext([]);
    expect((await post(createApp(ctx), { fen: 'x' })).status).toBe(400);
  });

  it('answers 503 without an API key', async () => {
    const { ctx } = testContext();
    const res = await post(createApp(ctx), body);
    expect(res.status).toBe(503);
    expect((await json(res)).error).toContain('ANTHROPIC_API_KEY');
  });
});
