import { describe, expect, it } from 'vitest';
import { coachOutputSchema, coachRequestSchema } from './coach';

describe('coach schemas', () => {
  it('accepts a valid request', () => {
    const parsed = coachRequestSchema.safeParse({
      gameId: 'g1',
      fen: 'rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1',
      playerColor: 'b',
      playerRating: 1200,
      opening: null,
      lines: [{ san: ['e5', 'Nf3'], eval: '+0.3' }],
    });
    expect(parsed.success).toBe(true);
  });

  it('rejects requests without lines and outputs without scenarios', () => {
    expect(coachRequestSchema.safeParse({ gameId: 'g', fen: 'x', lines: [] }).success).toBe(false);
    expect(coachOutputSchema.safeParse({}).success).toBe(false);
    expect(
      coachOutputSchema.safeParse({
        scenarios: [{ name: 'Plan', tag: 'centre', risk: '', steps: [{ san: 'e4', note: 'ok' }] }],
      }).success,
    ).toBe(true);
  });
});
