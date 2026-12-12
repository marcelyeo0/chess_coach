import { describe, expect, it } from 'vitest';
import { createApp } from './app';
import { recordCall } from './repos/llmCalls';
import { json, testContext } from './test/testContext';

describe('GET /api/health', () => {
  it('reports status without leaking the API key', async () => {
    const { ctx } = testContext(undefined, { ANTHROPIC_API_KEY: 'secret-key' });
    const res = await createApp(ctx).request('/api/health');
    expect(res.status).toBe(200);
    const body = await res.text();
    expect(JSON.parse(body)).toEqual({ status: 'ok', llmConfigured: true });
    expect(body).not.toContain('secret-key');
  });
});

describe('settings routes', () => {
  it('reads and updates the settings', async () => {
    const { ctx } = testContext(undefined, { MONTHLY_BUDGET_EUR: '7' });
    const app = createApp(ctx);
    expect((await json(app.request('/api/settings'))).monthlyBudgetEur).toBe(7);
    const res = await app.request('/api/settings', {
      method: 'PUT',
      body: JSON.stringify({ monthlyBudgetEur: 9, model: 'claude-haiku-5-5' }),
      headers: { 'Content-Type': 'application/json' },
    });
    expect((await json(res)).monthlyBudgetEur).toBe(9);
    const models = await json(app.request('/api/models'));
    expect(models.active).toBe('claude-haiku-5-5');
    expect(models.checkedOn).toBe('2026-12-12');
  });

  it('rejects a body that is not JSON', async () => {
    const { ctx } = testContext();
    const res = await createApp(ctx).request('/api/settings', { method: 'PUT', body: 'nope' });
    expect(res.status).toBe(400);
  });
});

describe('usage routes', () => {
  it('returns the month and game totals from recorded calls', async () => {
    const { ctx } = testContext();
    const usage = {
      model: 'claude-opus-5-5',
      inputTokens: 2000,
      outputTokens: 500,
      cacheReadTokens: 0,
      cacheWriteTokens: 0,
    };
    recordCall(ctx.db, { userId: 'me', gameId: 'g1', kind: 'coach', usage, usdToEur: 1 });
    recordCall(ctx.db, { userId: 'me', gameId: 'g2', kind: 'coach', usage, usdToEur: 1 });
    const body = await json(createApp(ctx).request('/api/usage?gameId=g1'));
    expect(body.budgetEur).toBe(5);
    expect(body.month.calls).toBe(2);
    expect(body.game.calls).toBe(1);
    expect(body.game.costEur).toBeCloseTo(0.018);
    expect(body.estimateSource).toBe('history');
  });

  it('estimates costs without any call', async () => {
    const { ctx } = testContext();
    const body = await json(createApp(ctx).request('/api/estimates'));
    expect(body.source).toBe('typical');
    expect(body.coachGameEur).toBeGreaterThan(body.testGameEur);
  });
});
