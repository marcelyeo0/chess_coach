import { Hono } from 'hono';
import { HTTPException } from 'hono/http-exception';
import type { ServerContext } from './context';
import { LlmNotConfiguredError } from './llm/provider';
import { coachRoutes } from './routes/coach';
import { gamesRoutes } from './routes/games';
import { reviewsRoutes } from './routes/reviews';
import { settingsRoutes } from './routes/settings';
import { usageRoutes } from './routes/usage';

/** Builds the HTTP application. Kept separate from the listener so tests can call it directly. */
export function createApp(ctx: ServerContext) {
  const app = new Hono().basePath('/api');

  app.get('/health', (c) =>
    c.json({
      status: 'ok',
      llmConfigured: Boolean(ctx.config.anthropicApiKey),
    }),
  );

  app.route('/', settingsRoutes(ctx));
  app.route('/', usageRoutes(ctx));
  app.route('/', coachRoutes(ctx));
  app.route('/', gamesRoutes(ctx));
  app.route('/', reviewsRoutes(ctx));

  app.onError((error, c) => {
    if (error instanceof HTTPException) return error.getResponse();
    if (error instanceof LlmNotConfiguredError) return c.json({ error: error.message }, 503);
    console.error(error);
    return c.json({ error: 'Erreur interne du serveur' }, 500);
  });

  return app;
}
