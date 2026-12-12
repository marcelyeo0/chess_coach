import { describe, expect, it } from 'vitest';
import type { ExplainRequest } from '../../shared/review';
import { upsertGame } from '../repos/games';
import { gameTotals } from '../repos/llmCalls';
import { getReview } from '../repos/reviews';
import { testContext } from '../test/testContext';
import { buildExplainPrompt } from './prompt';
import { explainReview } from './service';

const request: ExplainRequest = {
  playerColor: 'w',
  playerRating: 1200,
  botName: 'Bot Fou',
  result: 'Défaite par échec et mat',
  opening: 'Partie italienne',
  moves: '1. e4 e5 2. Cf3 Cc6 3. Fc4 Cd4 4. Cxe5',
  toExplain: [
    {
      ply: 6,
      played: '4. Cxe5',
      best: '4. Cxd4',
      category: 'Erreur',
      lossPercent: 14.2,
      evalBefore: '+0.2',
      evalAfter: '-0.8',
      reply: '4… Dg5',
    },
  ],
};

const answer = {
  summary: 'Bonne ouverture, puis le piège de Cd4.',
  moves: [
    { ply: 6, explanation: 'Tu prends l’appât.' },
    { ply: 99, explanation: 'Coup inventé.' },
  ],
};

describe('review prompt', () => {
  it('lists the moves to explain with the engine facts', () => {
    const { user } = buildExplainPrompt(request);
    expect(user).toContain(
      'ply 6 : 4. Cxe5 (Erreur, −14 % de chances de gain, éval. +0.2 → -0.8), meilleur coup 4. Cxd4, réponse du bot 4… Dg5',
    );
    expect(user).toContain('Partie italienne');
  });
});

describe('explainReview', () => {
  it('makes one call, keeps only requested plies, then serves the cache', async () => {
    const { ctx, fake } = testContext([answer]);
    upsertGame(ctx.db, 'me', {
      id: 'g1',
      mode: 'test',
      botId: 'fou',
      playerColor: 'w',
      cadence: null,
      createdAt: '2026-12-12T10:00:00.000Z',
      pgn: '',
      result: null,
      endReason: null,
      endedAt: null,
    });
    const first = await explainReview(ctx, 'g1', request);
    expect(first.explanations).toEqual({
      summary: 'Bonne ouverture, puis le piège de Cd4.',
      byPly: { 6: 'Tu prends l’appât.' },
    });
    expect(first.costEur).toBeGreaterThan(0);
    expect(gameTotals(ctx.db, 'me', 'g1', 'review').calls).toBe(1);

    const second = await explainReview(ctx, 'g1', request);
    expect(second).toMatchObject({ cached: true, costEur: 0 });
    expect(fake!.prompts).toHaveLength(1);
    expect(getReview(ctx.db, 'me', 'g1').explanations?.summary).toContain('piège');
  });

  it('retries once, then returns no explanations', async () => {
    const { ctx, fake } = testContext([{ nope: 1 }, { still: 'wrong' }]);
    expect((await explainReview(ctx, 'g1', request)).explanations).toBeNull();
    expect(fake!.prompts).toHaveLength(2);
  });
});
