import type { Db } from './db/database';
import { averageCallEur, averageCoachCallsPerGame } from './repos/llmCalls';
import { costUsd } from './pricing';

/**
 * Typical token counts, used until real calls exist. Measured order of magnitude
 * for the prompts in server/coach and server/review (thinking included in output).
 */
export const TYPICAL_TOKENS = {
  coach: { inputTokens: 1500, outputTokens: 900 },
  review: { inputTokens: 3500, outputTokens: 3000 },
} as const;

/** Coach calls in a coached game: one per player move, about 30 moves. */
export const TYPICAL_COACH_CALLS_PER_GAME = 30;

export interface CostEstimates {
  model: string;
  source: 'history' | 'typical';
  perCoachCallEur: number;
  reviewEur: number;
  coachGameEur: number;
  testGameEur: number;
}

export function typicalCallEur(model: string, kind: 'coach' | 'review', rate: number): number {
  return costUsd(model, TYPICAL_TOKENS[kind]) * rate;
}

/** Estimated cost of a game, from past calls when there are some, else from typical sizes. */
export function estimateCosts(db: Db, userId: string, model: string, rate: number): CostEstimates {
  const coachAvg = averageCallEur(db, userId, 'coach');
  const reviewAvg = averageCallEur(db, userId, 'review');
  const perCoachCallEur = coachAvg ?? typicalCallEur(model, 'coach', rate);
  const reviewEur = reviewAvg ?? typicalCallEur(model, 'review', rate);
  const callsPerGame = averageCoachCallsPerGame(db, userId) ?? TYPICAL_COACH_CALLS_PER_GAME;
  return {
    model,
    source: coachAvg !== null || reviewAvg !== null ? 'history' : 'typical',
    perCoachCallEur,
    reviewEur,
    coachGameEur: perCoachCallEur * callsPerGame + reviewEur,
    testGameEur: reviewEur,
  };
}
