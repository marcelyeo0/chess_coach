import { describe, expect, it } from 'vitest';
import { costUsd, DEFAULT_MODEL, getModelPrice, usdToEur } from './pricing';

describe('pricing', () => {
  it('knows the default model', () => {
    expect(getModelPrice(DEFAULT_MODEL)).not.toBeNull();
  });

  it('computes the cost from real token counts', () => {
    // 2 000 input × $4 + 500 output × $20, per million tokens.
    expect(costUsd('claude-opus-5-5', { inputTokens: 2000, outputTokens: 500 })).toBeCloseTo(0.018);
    expect(costUsd('claude-haiku-5-5', { inputTokens: 50_000, outputTokens: 0 })).toBeCloseTo(
      0.005,
    );
  });

  it('prices cache reads and writes', () => {
    const cost = costUsd('claude-sonnet-5-5', {
      inputTokens: 0,
      outputTokens: 0,
      cacheReadTokens: 1_000_000,
      cacheWriteTokens: 1_000_000,
    });
    expect(cost).toBeCloseTo(0.1 + 2.5);
  });

  it('uses the long-context tier of Haiku 5.5 above 100k prompt tokens', () => {
    expect(costUsd('claude-haiku-5-5', { inputTokens: 200_000, outputTokens: 0 })).toBeCloseTo(0.1);
  });

  it('rejects unknown models and converts to euros', () => {
    expect(() => costUsd('gpt-x', { inputTokens: 1, outputTokens: 1 })).toThrow();
    expect(usdToEur(10, 0.92)).toBeCloseTo(9.2);
  });
});
