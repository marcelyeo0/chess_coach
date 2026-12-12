import { describe, expect, it } from 'vitest';
import { cadenceLabel, getCadence } from './cadences';
import {
  DEFAULT_SETTINGS,
  loadSettings,
  resolveColor,
  sanitizeSettings,
  saveSettings,
} from './settings';

function memoryStorage() {
  const data = new Map<string, string>();
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  };
}

describe('new game settings', () => {
  it('round-trips through storage', () => {
    const storage = memoryStorage();
    const settings = {
      ...DEFAULT_SETTINGS,
      botId: 'roi' as const,
      clock: false,
      color: 'b' as const,
    };
    saveSettings(settings, storage);
    expect(loadSettings(storage)).toEqual(settings);
  });

  it('uses defaults for missing or corrupted data', () => {
    expect(loadSettings(memoryStorage())).toEqual(DEFAULT_SETTINGS);
    const storage = memoryStorage();
    storage.setItem('coach64.newGame', '{not json');
    expect(loadSettings(storage)).toEqual(DEFAULT_SETTINGS);
  });

  it('drops invalid fields', () => {
    expect(
      sanitizeSettings({ botId: 'magnus', mode: 'test', cadence: '99', clock: 'yes' }),
    ).toEqual({
      ...DEFAULT_SETTINGS,
      mode: 'test',
    });
  });

  it('resolves the random colour', () => {
    expect(resolveColor('r', () => 0.2)).toBe('w');
    expect(resolveColor('r', () => 0.8)).toBe('b');
    expect(resolveColor('b')).toBe('b');
  });
});

describe('cadences', () => {
  it('knows increments and labels', () => {
    expect(getCadence('15+10')).toMatchObject({ baseMs: 900_000, incrementMs: 10_000 });
    expect(cadenceLabel('10')).toBe('Rapide 10 min · chrono activé');
    expect(cadenceLabel(null)).toBe('Sans chrono');
  });
});
