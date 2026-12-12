import type { AppSettings } from '../../shared/appSettings';
import type { CoachRequest, CoachResponse } from '../../shared/coach';
import type { GameRecordDto } from '../../shared/game';
import type {
  ExplainRequest,
  ReviewAnalysis,
  ReviewExplanations,
  ReviewResponse,
} from '../../shared/review';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...init,
    headers: init?.body ? { 'Content-Type': 'application/json', ...init.headers } : init?.headers,
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new ApiError(res.status, body?.error ?? `Erreur ${res.status}`);
  }
  return (await res.json()) as T;
}

export interface CallTotals {
  costEur: number;
  costUsd: number;
  calls: number;
  inputTokens: number;
  outputTokens: number;
}

export interface UsageResponse {
  model: string;
  budgetEur: number;
  month: CallTotals;
  game: CallTotals | null;
  review: CallTotals | null;
  perCoachCallEur: number;
  estimateSource: 'history' | 'typical';
}

export interface EstimatesResponse {
  model: string;
  source: 'history' | 'typical';
  perCoachCallEur: number;
  reviewEur: number;
  coachGameEur: number;
  testGameEur: number;
}

export interface ModelsResponse {
  active: string;
  checkedOn: string;
  source: string;
  models: Array<{ id: string; label: string; input: number; output: number }>;
}

export const api = {
  coach: (body: CoachRequest) =>
    request<CoachResponse>('/coach', { method: 'POST', body: JSON.stringify(body) }),
  usage: (gameId?: string) =>
    request<UsageResponse>(`/usage${gameId ? `?gameId=${encodeURIComponent(gameId)}` : ''}`),
  estimates: () => request<EstimatesResponse>('/estimates'),
  settings: () => request<AppSettings>('/settings'),
  saveSettings: (patch: Partial<AppSettings>) =>
    request<AppSettings>('/settings', { method: 'PUT', body: JSON.stringify(patch) }),
  models: () => request<ModelsResponse>('/models'),
  games: () => request<GameRecordDto[]>('/games'),
  game: (id: string) => request<GameRecordDto>(`/games/${encodeURIComponent(id)}`),
  saveGame: (game: GameRecordDto) =>
    request<GameRecordDto>(`/games/${encodeURIComponent(game.id)}`, {
      method: 'PUT',
      body: JSON.stringify(game),
    }),
  review: (gameId: string) => request<ReviewResponse>(`/reviews/${encodeURIComponent(gameId)}`),
  saveAnalysis: (gameId: string, analysis: ReviewAnalysis) =>
    request<{ ok: true }>(`/reviews/${encodeURIComponent(gameId)}/analysis`, {
      method: 'PUT',
      body: JSON.stringify(analysis),
    }),
  explainReview: (gameId: string, body: ExplainRequest) =>
    request<{
      explanations: ReviewExplanations | null;
      cached: boolean;
      costEur: number;
      totalCostEur: number;
    }>(`/reviews/${encodeURIComponent(gameId)}/explain`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
};
