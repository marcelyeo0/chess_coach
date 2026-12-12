import { Hono } from 'hono';
import { estimateCosts } from '../estimates';
import { gameTotals, monthTotals } from '../repos/llmCalls';
import { activeModel, userSettings, type ServerContext } from '../context';

export function usageRoutes(ctx: ServerContext) {
  const app = new Hono();
  const { userId, usdToEur } = ctx.config;

  /** Data of the API usage card: month vs budget, current game, averages. */
  app.get('/usage', (c) => {
    const gameId = c.req.query('gameId');
    const model = activeModel(ctx);
    const estimates = estimateCosts(ctx.db, userId, model, usdToEur);
    return c.json({
      model,
      budgetEur: userSettings(ctx).monthlyBudgetEur,
      month: monthTotals(ctx.db, userId),
      game: gameId ? gameTotals(ctx.db, userId, gameId) : null,
      review: gameId ? gameTotals(ctx.db, userId, gameId, 'review') : null,
      perCoachCallEur: estimates.perCoachCallEur,
      estimateSource: estimates.source,
    });
  });

  app.get('/estimates', (c) => c.json(estimateCosts(ctx.db, userId, activeModel(ctx), usdToEur)));

  return app;
}
