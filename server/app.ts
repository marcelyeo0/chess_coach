import { Hono } from 'hono';
import type { AppConfig } from './config';

/** Builds the HTTP application. Kept separate from the listener so tests can call it directly. */
export function createApp(config: AppConfig) {
  const app = new Hono().basePath('/api');

  app.get('/health', (c) =>
    c.json({
      status: 'ok',
      llmConfigured: Boolean(config.anthropicApiKey),
    }),
  );

  return app;
}
