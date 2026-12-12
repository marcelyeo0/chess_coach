import { Hono } from 'hono';
import { coachRequestSchema } from '../../shared/coach';
import { explainLines } from '../coach/service';
import type { ServerContext } from '../context';

export function coachRoutes(ctx: ServerContext) {
  const app = new Hono();

  app.post('/coach', async (c) => {
    const parsed = coachRequestSchema.safeParse(await c.req.json().catch(() => null));
    if (!parsed.success) return c.json({ error: 'Requête invalide' }, 400);
    return c.json(await explainLines(ctx, parsed.data));
  });

  return app;
}
