import { describe, expect, it } from 'vitest';
import { createApp } from './app';
import { loadConfig } from './config';

describe('GET /api/health', () => {
  it('reports status without leaking the API key', async () => {
    const app = createApp(loadConfig({ ANTHROPIC_API_KEY: 'secret-key' }));
    const res = await app.request('/api/health');
    expect(res.status).toBe(200);
    const body = await res.text();
    expect(JSON.parse(body)).toEqual({ status: 'ok', llmConfigured: true });
    expect(body).not.toContain('secret-key');
  });
});
