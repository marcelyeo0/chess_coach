import { describe, expect, it } from 'vitest';
import type { GameRecord } from '../game/record';
import { expectedScore, ratingHistory, ratingSummary, updateRating } from './rating';

function game(
  id: string,
  result: GameRecord['result'],
  endedAt: string,
  botId: GameRecord['botId'] = 'fou',
): GameRecord {
  return {
    id,
    mode: 'test',
    botId,
    playerColor: 'w',
    cadence: null,
    createdAt: endedAt,
    pgn: '',
    result,
    endReason: result ? 'checkmate' : null,
    endedAt: result ? endedAt : null,
  };
}

describe('Elo rating', () => {
  it('expects 50 % between equal ratings', () => {
    expect(expectedScore(1500, 1500)).toBe(0.5);
    expect(updateRating(1500, 1500, 1)).toBe(1516);
  });

  it('only counts finished games, oldest first', () => {
    const games = [
      game('b', '0-1', '2026-12-02T10:00:00Z'),
      game('a', '1-0', '2026-12-01T10:00:00Z'),
      game('c', null, '2026-12-03T10:00:00Z'),
    ];
    const history = ratingHistory(games);
    expect(history.map((p) => p.gameId)).toEqual(['a', 'b']);
    expect(history[0]!.rating).toBeGreaterThan(1200);
  });

  it('summarises the rating and the weekly change', () => {
    const now = new Date('2026-12-12T12:00:00Z');
    const summary = ratingSummary([game('a', '1-0', '2026-12-11T10:00:00Z', 'roi')], now);
    expect(summary.rating).toBeGreaterThan(1230);
    expect(summary.weekDelta).toBe(summary.rating - 1200);
    expect(ratingSummary([], now)).toEqual({ rating: 1200, weekDelta: 0 });
  });
});
