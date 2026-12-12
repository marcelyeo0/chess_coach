import { describe, expect, it } from 'vitest';
import { openDatabase } from './db/database';
import { estimateCosts, TYPICAL_COACH_CALLS_PER_GAME, typicalCallEur } from './estimates';
import { recordCall } from './repos/llmCalls';

describe('cost estimates', () => {
  it('uses typical token counts without history', () => {
    const db = openDatabase(':memory:');
    const estimates = estimateCosts(db, 'me', 'claude-haiku-5-5', 1);
    expect(estimates.source).toBe('typical');
    expect(estimates.perCoachCallEur).toBeCloseTo(typicalCallEur('claude-haiku-5-5', 'coach', 1));
    expect(estimates.coachGameEur).toBeCloseTo(
      estimates.perCoachCallEur * TYPICAL_COACH_CALLS_PER_GAME + estimates.reviewEur,
    );
    expect(estimates.testGameEur).toBe(estimates.reviewEur);
  });

  it('uses real averages once calls exist', () => {
    const db = openDatabase(':memory:');
    const usage = {
      model: 'claude-opus-5-5',
      inputTokens: 1_000_000,
      outputTokens: 0,
      cacheReadTokens: 0,
      cacheWriteTokens: 0,
    };
    recordCall(db, { userId: 'me', gameId: 'g', kind: 'coach', usage, usdToEur: 1 });
    recordCall(db, { userId: 'me', gameId: 'g', kind: 'coach', usage, usdToEur: 1 });
    const estimates = estimateCosts(db, 'me', 'claude-haiku-5-5', 1);
    expect(estimates.source).toBe('history');
    expect(estimates.perCoachCallEur).toBeCloseTo(4);
    expect(estimates.coachGameEur).toBeCloseTo(4 * 2 + estimates.reviewEur);
  });
});
