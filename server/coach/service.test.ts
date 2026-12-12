import { beforeEach, describe, expect, it } from 'vitest';
import type { CoachRequest } from '../../shared/coach';
import { gameTotals } from '../repos/llmCalls';
import { testContext } from '../test/testContext';
import { buildCoachPrompt } from './prompt';
import { alignExplanations, clearCoachMemoryCache, explainLines } from './service';

const request: CoachRequest = {
  gameId: 'g1',
  fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',
  playerColor: 'w',
  playerRating: 1200,
  opening: 'Partie des trois cavaliers',
  lines: [
    { san: ['Bc4', 'Bc5', 'c3'], eval: '+0.3' },
    { san: ['Bb5', 'a6'], eval: '+0.4' },
  ],
};

const answer = {
  scenarios: [
    {
      name: 'Attaque sur f7',
      tag: 'italienne',
      risk: 'Attention à Cd4.',
      steps: [
        { san: 'Bc4', note: 'Le fou vise f7.' },
        { san: 'Nf6', note: 'Le bot développe.' },
      ],
    },
    { name: '', tag: 'espagnole', risk: '', steps: [] },
  ],
};

describe('coach prompt', () => {
  it('sends the FEN, the lines, their evals, the opening and the level', () => {
    const prompt = buildCoachPrompt(request);
    expect(prompt.user).toContain(request.fen);
    expect(prompt.user).toContain('Ligne 1 (éval. pour les Blancs +0.3) : Bc4 Bc5 c3');
    expect(prompt.user).toContain('Partie des trois cavaliers');
    expect(prompt.user).toContain('1200 Elo');
  });
});

describe('alignExplanations', () => {
  it('keeps the engine moves and matches notes by position', () => {
    const aligned = alignExplanations(request, answer);
    expect(aligned[0]!.notes).toEqual(['Le fou vise f7.', 'Le bot développe.', '']);
    expect(aligned[1]!.name).toBe('Ligne 2');
    expect(aligned[1]!.notes).toEqual(['', '']);
  });
});

describe('explainLines', () => {
  beforeEach(() => clearCoachMemoryCache());

  it('explains, records the call, then serves the cache for free', async () => {
    const { ctx, fake } = testContext([answer]);
    const first = await explainLines(ctx, request);
    expect(first.cached).toBe(false);
    expect(first.costEur).toBeGreaterThan(0);
    expect(first.explanations?.[0]?.name).toBe('Attaque sur f7');
    expect(gameTotals(ctx.db, 'me', 'g1').calls).toBe(1);

    const second = await explainLines(ctx, request);
    expect(second).toMatchObject({ cached: true, costEur: 0 });
    clearCoachMemoryCache();
    expect((await explainLines(ctx, request)).cached).toBe(true);
    expect(fake!.prompts).toHaveLength(1);
  });

  it('retries once on invalid output, then gives up without explanations', async () => {
    const { ctx, fake } = testContext([{ wrong: true }, { scenarios: 'nope' }]);
    const result = await explainLines(ctx, request);
    expect(result.explanations).toBeNull();
    expect(fake!.prompts).toHaveLength(2);
    expect(gameTotals(ctx.db, 'me', 'g1').calls).toBe(2);
  });

  it('succeeds on the retry', async () => {
    const { ctx } = testContext([{ wrong: true }, answer]);
    expect((await explainLines(ctx, request)).explanations).not.toBeNull();
  });
});
