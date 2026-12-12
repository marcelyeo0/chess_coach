import { beforeEach, describe, expect, it } from 'vitest';
import { openDatabase, type Db } from '../db/database';
import type { LlmUsage } from '../llm/provider';
import {
  averageCallEur,
  averageCoachCallsPerGame,
  gameTotals,
  monthStart,
  monthTotals,
  recordCall,
} from './llmCalls';

const usage: LlmUsage = {
  model: 'claude-opus-5-5',
  inputTokens: 2000,
  outputTokens: 500,
  cacheReadTokens: 0,
  cacheWriteTokens: 0,
};

describe('llm_calls repository', () => {
  let db: Db;
  beforeEach(() => {
    db = openDatabase(':memory:');
  });

  it('records the real cost of a call', () => {
    const call = recordCall(db, {
      userId: 'me',
      gameId: 'g1',
      kind: 'coach',
      usage,
      usdToEur: 0.5,
    });
    expect(call.costUsd).toBeCloseTo(0.018);
    expect(call.costEur).toBeCloseTo(0.009);
  });

  it('sums the month and the game', () => {
    const now = new Date('2026-12-12T10:00:00Z');
    recordCall(db, { userId: 'me', gameId: 'g1', kind: 'coach', usage, usdToEur: 1, now });
    recordCall(db, { userId: 'me', gameId: 'g1', kind: 'review', usage, usdToEur: 1, now });
    recordCall(db, { userId: 'me', gameId: 'g2', kind: 'coach', usage, usdToEur: 1, now });
    recordCall(db, {
      userId: 'me',
      gameId: 'old',
      kind: 'coach',
      usage,
      usdToEur: 1,
      now: new Date('2026-11-30T23:00:00Z'),
    });
    recordCall(db, { userId: 'other', gameId: 'g1', kind: 'coach', usage, usdToEur: 1, now });

    const month = monthTotals(db, 'me', now);
    expect(month.calls).toBe(3);
    expect(month.costEur).toBeCloseTo(0.054);
    expect(month.inputTokens).toBe(6000);

    expect(gameTotals(db, 'me', 'g1').calls).toBe(2);
    expect(gameTotals(db, 'me', 'g1', 'review').calls).toBe(1);
    expect(averageCallEur(db, 'me', 'coach')).toBeCloseTo(0.018);
    expect(averageCoachCallsPerGame(db, 'me')).toBe(1);
  });

  it('returns zeros without calls', () => {
    expect(monthTotals(db, 'me')).toEqual({
      costEur: 0,
      costUsd: 0,
      calls: 0,
      inputTokens: 0,
      outputTokens: 0,
    });
    expect(averageCallEur(db, 'me', 'review')).toBeNull();
  });

  it('starts the month on the first day in UTC', () => {
    expect(monthStart(new Date('2026-12-12T10:00:00Z'))).toBe('2026-12-01T00:00:00.000Z');
  });
});
