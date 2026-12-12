import { Chess } from 'chess.js';
import type { GameRecordDto } from '../../shared/game';
import type { Db } from '../db/database';

interface GameRow {
  id: string;
  mode: GameRecordDto['mode'];
  bot_id: GameRecordDto['botId'];
  player_color: GameRecordDto['playerColor'];
  cadence: GameRecordDto['cadence'];
  pgn: string;
  result: GameRecordDto['result'];
  end_reason: GameRecordDto['endReason'];
  created_at: string;
  ended_at: string | null;
}

function toDto(row: GameRow): GameRecordDto {
  return {
    id: row.id,
    mode: row.mode,
    botId: row.bot_id,
    playerColor: row.player_color,
    cadence: row.cadence,
    pgn: row.pgn,
    result: row.result,
    endReason: row.end_reason,
    createdAt: row.created_at,
    endedAt: row.ended_at,
  };
}

/** Moves of a PGN, for the moves table. An unreadable PGN gives no moves. */
export function pgnMoves(pgn: string): Array<{ san: string; uci: string; fenAfter: string }> {
  if (!pgn.trim()) return [];
  const chess = new Chess();
  try {
    chess.loadPgn(pgn);
  } catch {
    return [];
  }
  return chess.history({ verbose: true }).map((m) => ({
    san: m.san,
    uci: `${m.from}${m.to}${m.promotion ?? ''}`,
    fenAfter: m.after,
  }));
}

/** Creates or updates a game and rewrites its moves. Returns false if it belongs to someone else. */
export function upsertGame(db: Db, userId: string, game: GameRecordDto): boolean {
  const owner = db.prepare('SELECT user_id FROM games WHERE id = ?').get(game.id) as
    { user_id: string } | undefined;
  if (owner && owner.user_id !== userId) return false;
  const now = new Date().toISOString();
  db.transaction(() => {
    db.prepare(
      `INSERT INTO games (id, user_id, mode, bot_id, player_color, cadence, pgn, result, end_reason,
         created_at, ended_at, updated_at)
       VALUES (@id, @userId, @mode, @botId, @playerColor, @cadence, @pgn, @result, @endReason,
         @createdAt, @endedAt, @now)
       ON CONFLICT (id) DO UPDATE SET pgn = excluded.pgn, result = excluded.result,
         end_reason = excluded.end_reason, ended_at = excluded.ended_at, updated_at = excluded.updated_at`,
    ).run({ ...game, userId, now });
    db.prepare('DELETE FROM moves WHERE game_id = ?').run(game.id);
    const insert = db.prepare(
      'INSERT INTO moves (game_id, user_id, ply, san, uci, fen_after) VALUES (?, ?, ?, ?, ?, ?)',
    );
    pgnMoves(game.pgn).forEach((m, ply) =>
      insert.run(game.id, userId, ply, m.san, m.uci, m.fenAfter),
    );
  })();
  return true;
}

export function getGame(db: Db, userId: string, id: string): GameRecordDto | null {
  const row = db.prepare('SELECT * FROM games WHERE user_id = ? AND id = ?').get(userId, id) as
    GameRow | undefined;
  return row ? toDto(row) : null;
}

export function listGames(db: Db, userId: string): GameRecordDto[] {
  const rows = db
    .prepare('SELECT * FROM games WHERE user_id = ? ORDER BY created_at DESC')
    .all(userId) as GameRow[];
  return rows.map(toDto);
}

export function deleteGame(db: Db, userId: string, id: string): boolean {
  return db.prepare('DELETE FROM games WHERE user_id = ? AND id = ?').run(userId, id).changes > 0;
}
