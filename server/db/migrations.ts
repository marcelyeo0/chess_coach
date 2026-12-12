/**
 * Versioned schema migrations. Never edit a migration that has shipped:
 * add a new one at the end. Every table carries `user_id` (always "me" in the
 * personal version) so a multi-user version can be added later.
 */
export interface Migration {
  version: number;
  name: string;
  sql: string;
}

export const MIGRATIONS: readonly Migration[] = [
  {
    version: 1,
    name: 'initial schema',
    sql: `
      CREATE TABLE games (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        mode TEXT NOT NULL CHECK (mode IN ('coach', 'test')),
        bot_id TEXT NOT NULL,
        player_color TEXT NOT NULL CHECK (player_color IN ('w', 'b')),
        cadence TEXT,
        pgn TEXT NOT NULL DEFAULT '',
        result TEXT,
        end_reason TEXT,
        created_at TEXT NOT NULL,
        ended_at TEXT,
        updated_at TEXT NOT NULL
      );
      CREATE INDEX games_user_created ON games (user_id, created_at);

      CREATE TABLE moves (
        game_id TEXT NOT NULL REFERENCES games (id) ON DELETE CASCADE,
        user_id TEXT NOT NULL,
        ply INTEGER NOT NULL,
        san TEXT NOT NULL,
        uci TEXT NOT NULL,
        fen_after TEXT NOT NULL,
        PRIMARY KEY (game_id, ply)
      );

      CREATE TABLE reviews (
        game_id TEXT PRIMARY KEY REFERENCES games (id) ON DELETE CASCADE,
        user_id TEXT NOT NULL,
        analysis_json TEXT,
        explanations_json TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE llm_calls (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT NOT NULL,
        game_id TEXT,
        kind TEXT NOT NULL CHECK (kind IN ('coach', 'review')),
        model TEXT NOT NULL,
        input_tokens INTEGER NOT NULL,
        output_tokens INTEGER NOT NULL,
        cache_read_tokens INTEGER NOT NULL DEFAULT 0,
        cache_write_tokens INTEGER NOT NULL DEFAULT 0,
        cost_usd REAL NOT NULL,
        cost_eur REAL NOT NULL,
        created_at TEXT NOT NULL
      );
      CREATE INDEX llm_calls_user_created ON llm_calls (user_id, created_at);
      CREATE INDEX llm_calls_game ON llm_calls (game_id);

      CREATE TABLE settings (
        user_id TEXT NOT NULL,
        key TEXT NOT NULL,
        value TEXT NOT NULL,
        PRIMARY KEY (user_id, key)
      );

      CREATE TABLE coach_cache (
        user_id TEXT NOT NULL,
        cache_key TEXT NOT NULL,
        response_json TEXT NOT NULL,
        created_at TEXT NOT NULL,
        PRIMARY KEY (user_id, cache_key)
      );
    `,
  },
];
