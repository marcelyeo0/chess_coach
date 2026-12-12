import { Hono } from 'hono';
import { gameRecordSchema } from '../../shared/game';
import type { ServerContext } from '../context';
import { getGame, listGames, upsertGame } from '../repos/games';

export function gamesRoutes(ctx: ServerContext) {
  const app = new Hono();
  const { userId } = ctx.config;

  app.get('/games', (c) => c.json(listGames(ctx.db, userId)));

  app.get('/games/:id', (c) => {
    const game = getGame(ctx.db, userId, c.req.param('id'));
    return game ? c.json(game) : c.json({ error: 'Partie introuvable' }, 404);
  });

  app.put('/games/:id', async (c) => {
    const parsed = gameRecordSchema.safeParse(await c.req.json().catch(() => null));
    if (!parsed.success || parsed.data.id !== c.req.param('id')) {
      return c.json({ error: 'Partie invalide' }, 400);
    }
    if (!upsertGame(ctx.db, userId, parsed.data)) return c.json({ error: 'Accès refusé' }, 403);
    return c.json(parsed.data);
  });

  return app;
}
