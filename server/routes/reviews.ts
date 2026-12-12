import { Hono } from 'hono';
import { explainRequestSchema, reviewAnalysisSchema } from '../../shared/review';
import type { ServerContext } from '../context';
import { getGame } from '../repos/games';
import { gameTotals } from '../repos/llmCalls';
import { getReview, saveAnalysis } from '../repos/reviews';
import { explainReview } from '../review/service';

export function reviewsRoutes(ctx: ServerContext) {
  const app = new Hono();
  const { userId } = ctx.config;
  const notFound = { error: 'Partie introuvable' };

  app.get('/reviews/:gameId', (c) => {
    const gameId = c.req.param('gameId');
    if (!getGame(ctx.db, userId, gameId)) return c.json(notFound, 404);
    return c.json({
      ...getReview(ctx.db, userId, gameId),
      costEur: gameTotals(ctx.db, userId, gameId, 'review').costEur,
    });
  });

  app.put('/reviews/:gameId/analysis', async (c) => {
    const gameId = c.req.param('gameId');
    if (!getGame(ctx.db, userId, gameId)) return c.json(notFound, 404);
    const parsed = reviewAnalysisSchema.safeParse(await c.req.json().catch(() => null));
    if (!parsed.success) return c.json({ error: 'Analyse invalide' }, 400);
    saveAnalysis(ctx.db, userId, gameId, parsed.data);
    return c.json({ ok: true });
  });

  app.post('/reviews/:gameId/explain', async (c) => {
    const gameId = c.req.param('gameId');
    if (!getGame(ctx.db, userId, gameId)) return c.json(notFound, 404);
    const parsed = explainRequestSchema.safeParse(await c.req.json().catch(() => null));
    if (!parsed.success) return c.json({ error: 'Requête invalide' }, 400);
    const result = await explainReview(ctx, gameId, parsed.data);
    return c.json({
      ...result,
      totalCostEur: gameTotals(ctx.db, userId, gameId, 'review').costEur,
    });
  });

  return app;
}
