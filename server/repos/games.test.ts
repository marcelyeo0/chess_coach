import { describe, expect, it } from 'vitest';
import type { GameRecordDto } from '../../shared/game';
import { openDatabase } from '../db/database';
import { deleteGame, getGame, listGames, pgnMoves, upsertGame } from './games';

const game: GameRecordDto = {
  id: 'g1',
  mode: 'test',
  botId: 'fou',
  playerColor: 'w',
  cadence: '10',
  createdAt: '2026-12-12T10:00:00.000Z',
  pgn: '1. e4 e5 2. Nf3',
  result: null,
  endReason: null,
  endedAt: null,
};

describe('games repository', () => {
  it('saves a game with its moves, then updates it', () => {
    const db = openDatabase(':memory:');
    expect(upsertGame(db, 'me', game)).toBe(true);
    expect(getGame(db, 'me', 'g1')).toEqual(game);
    const moves = db
      .prepare('SELECT ply, san, uci FROM moves WHERE game_id = ? ORDER BY ply')
      .all('g1');
    expect(moves).toEqual([
      { ply: 0, san: 'e4', uci: 'e2e4' },
      { ply: 1, san: 'e5', uci: 'e7e5' },
      { ply: 2, san: 'Nf3', uci: 'g1f3' },
    ]);

    const finished = {
      ...game,
      pgn: '1. e4 e5',
      result: '0-1' as const,
      endReason: 'resign' as const,
      endedAt: '2026-12-12T10:05:00.000Z',
    };
    upsertGame(db, 'me', finished);
    expect(getGame(db, 'me', 'g1')).toEqual(finished);
    expect(db.prepare('SELECT COUNT(*) AS n FROM moves').get()).toEqual({ n: 2 });
  });

  it('keeps games per user and lists the newest first', () => {
    const db = openDatabase(':memory:');
    upsertGame(db, 'me', game);
    upsertGame(db, 'me', { ...game, id: 'g2', createdAt: '2026-12-12T11:00:00.000Z' });
    expect(upsertGame(db, 'someone', { ...game, pgn: '' })).toBe(false);
    expect(getGame(db, 'someone', 'g1')).toBeNull();
    expect(listGames(db, 'me').map((g) => g.id)).toEqual(['g2', 'g1']);
    expect(deleteGame(db, 'me', 'g2')).toBe(true);
    expect(listGames(db, 'me')).toHaveLength(1);
  });

  it('ignores an unreadable PGN', () => {
    expect(pgnMoves('1. e5 ??')).toEqual([]);
  });
});
