import type { ReviewAnalysis, ReviewExplanations } from '../../shared/review';
import type { Db } from '../db/database';

interface ReviewRow {
  analysis_json: string | null;
  explanations_json: string | null;
}

export function getReview(
  db: Db,
  userId: string,
  gameId: string,
): { analysis: ReviewAnalysis | null; explanations: ReviewExplanations | null } {
  const row = db
    .prepare(
      'SELECT analysis_json, explanations_json FROM reviews WHERE user_id = ? AND game_id = ?',
    )
    .get(userId, gameId) as ReviewRow | undefined;
  return {
    analysis: row?.analysis_json ? (JSON.parse(row.analysis_json) as ReviewAnalysis) : null,
    explanations: row?.explanations_json
      ? (JSON.parse(row.explanations_json) as ReviewExplanations)
      : null,
  };
}

function upsert(db: Db, userId: string, gameId: string, column: keyof ReviewRow, value: string) {
  const now = new Date().toISOString();
  db.prepare(
    `INSERT INTO reviews (game_id, user_id, ${column}, created_at, updated_at) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT (game_id) DO UPDATE SET ${column} = excluded.${column}, updated_at = excluded.updated_at`,
  ).run(gameId, userId, value, now, now);
}

export function saveAnalysis(db: Db, userId: string, gameId: string, analysis: ReviewAnalysis) {
  upsert(db, userId, gameId, 'analysis_json', JSON.stringify(analysis));
}

export function saveExplanations(
  db: Db,
  userId: string,
  gameId: string,
  explanations: ReviewExplanations,
) {
  upsert(db, userId, gameId, 'explanations_json', JSON.stringify(explanations));
}
