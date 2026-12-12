import { getBot } from '../bots/bots';
import { playerOutcome, type GameRecord } from '../game/record';

/** Rating against the bots: classic Elo, starting at 1200 with K = 32. */
export const RATING_START = 1200;
export const RATING_K = 32;

export function expectedScore(rating: number, opponent: number): number {
  return 1 / (1 + 10 ** ((opponent - rating) / 400));
}

export function updateRating(rating: number, opponent: number, score: 0 | 0.5 | 1): number {
  return rating + RATING_K * (score - expectedScore(rating, opponent));
}

export interface RatingPoint {
  gameId: string;
  date: string;
  rating: number;
}

const SCORES = { win: 1, draw: 0.5, loss: 0 } as const;

/** Rating history over finished games, oldest first. */
export function ratingHistory(games: readonly GameRecord[]): RatingPoint[] {
  const finished = games
    .filter((g) => g.result !== null)
    .slice()
    .sort((a, b) => (a.endedAt ?? a.createdAt).localeCompare(b.endedAt ?? b.createdAt));
  let rating = RATING_START;
  const points: RatingPoint[] = [];
  for (const game of finished) {
    const outcome = playerOutcome(game);
    if (!outcome) continue;
    rating = updateRating(rating, getBot(game.botId).elo, SCORES[outcome]);
    points.push({ gameId: game.id, date: game.endedAt ?? game.createdAt, rating });
  }
  return points;
}

export interface RatingSummary {
  rating: number;
  /** Change over the last 7 days, rounded. */
  weekDelta: number;
}

export function ratingSummary(games: readonly GameRecord[], now = new Date()): RatingSummary {
  const history = ratingHistory(games);
  const current = history.at(-1)?.rating ?? RATING_START;
  const weekAgo = new Date(now.getTime() - 7 * 24 * 3600 * 1000).toISOString();
  const before = history.filter((p) => p.date < weekAgo).at(-1)?.rating ?? RATING_START;
  return { rating: Math.round(current), weekDelta: Math.round(current - before) };
}
