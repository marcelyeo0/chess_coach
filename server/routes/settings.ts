import { Hono } from 'hono';
import { MODELS, PRICING_CHECKED_ON, PRICING_SOURCE } from '../pricing';
import { saveSettings } from '../repos/settings';
import { activeModel, userSettings, type ServerContext } from '../context';

export function settingsRoutes(ctx: ServerContext) {
  const app = new Hono();

  app.get('/settings', (c) => c.json(userSettings(ctx)));

  app.put('/settings', async (c) => {
    const body: unknown = await c.req.json().catch(() => null);
    if (typeof body !== 'object' || body === null) return c.json({ error: 'JSON attendu' }, 400);
    saveSettings(ctx.db, ctx.config.userId, body);
    return c.json(userSettings(ctx));
  });

  app.get('/models', (c) =>
    c.json({
      active: activeModel(ctx),
      checkedOn: PRICING_CHECKED_ON,
      source: PRICING_SOURCE,
      models: MODELS.map(({ id, label, input, output }) => ({ id, label, input, output })),
    }),
  );

  return app;
}
