import { describe, expect, it } from 'vitest';
import { DEFAULT_APP_SETTINGS, sanitizeAppSettings } from './appSettings';

describe('sanitizeAppSettings', () => {
  it('returns defaults for empty input', () => {
    expect(sanitizeAppSettings(null)).toEqual(DEFAULT_APP_SETTINGS);
  });

  it('clamps depths and keeps valid values', () => {
    expect(
      sanitizeAppSettings({
        coachDepth: 99,
        reviewDepth: '10',
        monthlyBudgetEur: 12,
        analysisFrequency: 'demand',
        sound: false,
        playerName: '  Alex ',
      }),
    ).toEqual({
      ...DEFAULT_APP_SETTINGS,
      coachDepth: 24,
      reviewDepth: 10,
      monthlyBudgetEur: 12,
      analysisFrequency: 'demand',
      sound: false,
      playerName: 'Alex',
    });
  });

  it('rejects a negative budget', () => {
    expect(sanitizeAppSettings({ monthlyBudgetEur: -3 }).monthlyBudgetEur).toBe(5);
  });
});
