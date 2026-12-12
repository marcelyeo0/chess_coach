import type { Db } from '../db/database';
import type { LlmUsage } from '../llm/provider';
import { costUsd, usdToEur } from '../pricing';

export type CallKind = 'coach' | 'review';

export interface RecordedCall {
  id: number;
  costUsd: number;
  costEur: number;
}

/** Saves one LLM call with its real token counts and its cost. */
export function recordCall(
  db: Db,
  call: {
    userId: string;
    gameId: string | null;
    kind: CallKind;
    usage: LlmUsage;
    usdToEur: number;
    now?: Date;
  },
): RecordedCall {
  const usd = costUsd(call.usage.model, call.usage);
  const eur = usdToEur(usd, call.usdToEur);
  const result = db
    .prepare(
      `INSERT INTO llm_calls (user_id, game_id, kind, model, input_tokens, output_tokens,
        cache_read_tokens, cache_write_tokens, cost_usd, cost_eur, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      call.userId,
      call.gameId,
      call.kind,
      call.usage.model,
      call.usage.inputTokens,
      call.usage.outputTokens,
      call.usage.cacheReadTokens,
      call.usage.cacheWriteTokens,
      usd,
      eur,
      (call.now ?? new Date()).toISOString(),
    );
  return { id: Number(result.lastInsertRowid), costUsd: usd, costEur: eur };
}

export interface CallTotals {
  costEur: number;
  costUsd: number;
  calls: number;
  inputTokens: number;
  outputTokens: number;
}

const TOTALS_SQL = `SELECT COALESCE(SUM(cost_eur), 0) AS costEur, COALESCE(SUM(cost_usd), 0) AS costUsd,
  COUNT(*) AS calls, COALESCE(SUM(input_tokens + cache_read_tokens + cache_write_tokens), 0) AS inputTokens,
  COALESCE(SUM(output_tokens), 0) AS outputTokens FROM llm_calls`;

/** First instant of the month of `now`, in UTC. */
export function monthStart(now: Date): string {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
}

export function monthTotals(db: Db, userId: string, now = new Date()): CallTotals {
  return db
    .prepare(`${TOTALS_SQL} WHERE user_id = ? AND created_at >= ?`)
    .get(userId, monthStart(now)) as CallTotals;
}

export function gameTotals(db: Db, userId: string, gameId: string, kind?: CallKind): CallTotals {
  if (kind) {
    return db
      .prepare(`${TOTALS_SQL} WHERE user_id = ? AND game_id = ? AND kind = ?`)
      .get(userId, gameId, kind) as CallTotals;
  }
  return db
    .prepare(`${TOTALS_SQL} WHERE user_id = ? AND game_id = ?`)
    .get(userId, gameId) as CallTotals;
}

/** Average cost of one call of a kind over the whole history; null without calls. */
export function averageCallEur(db: Db, userId: string, kind: CallKind): number | null {
  const row = db
    .prepare('SELECT AVG(cost_eur) AS avg FROM llm_calls WHERE user_id = ? AND kind = ?')
    .get(userId, kind) as { avg: number | null };
  return row.avg;
}

/** Average number of coach calls per coached game that had at least one. */
export function averageCoachCallsPerGame(db: Db, userId: string): number | null {
  const row = db
    .prepare(
      `SELECT AVG(n) AS avg FROM (SELECT COUNT(*) AS n FROM llm_calls
       WHERE user_id = ? AND kind = 'coach' AND game_id IS NOT NULL GROUP BY game_id)`,
    )
    .get(userId) as { avg: number | null };
  return row.avg;
}
