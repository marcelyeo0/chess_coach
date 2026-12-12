import { describe, expect, it } from 'vitest';
import type { GameRecord } from '../game/record';
import { summarizeGames } from './summary';

const game = (
  botId: GameRecord['botId'],
  result: GameRecord['result'],
  mode: GameRecord['mode'] = 'test',
): GameRecord => ({
  id: Math.random().toString(),
  mode,
  botId,
  playerColor: 'w',
  cadence: null,
  createdAt: '2026-12-12',
  pgn: '',
  result,
  endReason: null,
  endedAt: null,
});

describe('summarizeGames', () => {
  it('counts finished games overall and per bot', () => {
    const summary = summarizeGames([
      game('roi', '0-1'),
      game('pion', '1-0', 'coach'),
      game('pion', '1/2-1/2'),
      game('fou', null),
    ]);
    expect(summary).toMatchObject({
      finished: 3,
      wins: 1,
      draws: 1,
      losses: 1,
      coached: 1,
      tests: 2,
    });
    expect(summary.byBot.map((b) => b.botId)).toEqual(['pion', 'roi']);
    expect(summary.byBot[0]).toMatchObject({ games: 2, wins: 1, draws: 1 });
  });
});
