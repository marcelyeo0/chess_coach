import { describe, expect, it } from 'vitest';
import { DEFAULT_APP_SETTINGS } from '../../shared/appSettings';
import { openDatabase } from '../db/database';
import { loadSettings, saveSettings } from './settings';

describe('settings repository', () => {
  it('returns defaults, then saved values', () => {
    const db = openDatabase(':memory:');
    expect(loadSettings(db, 'me')).toEqual(DEFAULT_APP_SETTINGS);
    expect(loadSettings(db, 'me', { monthlyBudgetEur: 8 }).monthlyBudgetEur).toBe(8);

    saveSettings(db, 'me', { monthlyBudgetEur: 12, sound: false, unknown: 1 });
    const loaded = loadSettings(db, 'me', { monthlyBudgetEur: 8 });
    expect(loaded.monthlyBudgetEur).toBe(12);
    expect(loaded.sound).toBe(false);
    expect(loaded).not.toHaveProperty('unknown');
    expect(loadSettings(db, 'someone-else').sound).toBe(true);
  });
});
