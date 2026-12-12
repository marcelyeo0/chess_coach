import { describe, expect, it } from 'vitest';
import { createGameRecord, gamePath, playerOutcome } from './record';
import { DEFAULT_SETTINGS } from './settings';

describe('game records', () => {
  it('creates a record from the new game settings', () => {
    const record = createGameRecord(
      { ...DEFAULT_SETTINGS, color: 'r', clock: false },
      { id: 'g1', now: new Date('2026-01-02T03:04:05Z'), rng: () => 0.9 },
    );
    expect(record).toMatchObject({
      id: 'g1',
      mode: 'coach',
      botId: 'fou',
      playerColor: 'b',
      cadence: null,
      createdAt: '2026-01-02T03:04:05.000Z',
      result: null,
    });
  });

  it('routes coached and test games to their screens', () => {
    expect(gamePath({ id: 'a', mode: 'coach' })).toBe('/play/a');
    expect(gamePath({ id: 'b', mode: 'test' })).toBe('/test/b');
  });

  it('reads the outcome from the player side', () => {
    expect(playerOutcome({ result: '1-0', playerColor: 'w' })).toBe('win');
    expect(playerOutcome({ result: '1-0', playerColor: 'b' })).toBe('loss');
    expect(playerOutcome({ result: '1/2-1/2', playerColor: 'b' })).toBe('draw');
    expect(playerOutcome({ result: null, playerColor: 'w' })).toBeNull();
  });
});
