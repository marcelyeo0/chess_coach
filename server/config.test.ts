import { describe, expect, it } from 'vitest';
import { DEFAULTS, loadConfig } from './config';

describe('loadConfig', () => {
  it('falls back to defaults when variables are missing or empty', () => {
    const config = loadConfig({ ANTHROPIC_API_KEY: '', MONTHLY_BUDGET_EUR: '' });
    expect(config).toEqual({
      anthropicApiKey: undefined,
      llmModel: undefined,
      ...DEFAULTS,
    });
  });

  it('reads and coerces values from the environment', () => {
    const config = loadConfig({
      ANTHROPIC_API_KEY: 'test-key',
      PORT: '9000',
      APP_USER_ID: 'alice',
      MONTHLY_BUDGET_EUR: '12.5',
    });
    expect(config.anthropicApiKey).toBe('test-key');
    expect(config.port).toBe(9000);
    expect(config.userId).toBe('alice');
    expect(config.monthlyBudgetEur).toBe(12.5);
  });

  it('rejects an invalid budget', () => {
    expect(() => loadConfig({ MONTHLY_BUDGET_EUR: '-1' })).toThrow();
  });
});
