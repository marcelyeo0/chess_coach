/** User preferences shared by every screen (stored on the server, cached locally). */
export type AnalysisFrequency = 'every' | 'demand';

export interface AppSettings {
  monthlyBudgetEur: number;
  /** LLM model id, see server/pricing.ts. Empty string: server default. */
  model: string;
  analysisFrequency: AnalysisFrequency;
  /** Stockfish depth for the coach lines and the eval bar. */
  coachDepth: number;
  /** Stockfish depth per position during a review. */
  reviewDepth: number;
  sound: boolean;
  playerName: string;
}

export const DEFAULT_APP_SETTINGS: AppSettings = {
  monthlyBudgetEur: 5,
  model: '',
  analysisFrequency: 'every',
  coachDepth: 16,
  reviewDepth: 14,
  sound: true,
  playerName: 'Moi',
};

export const DEPTH_LIMITS = { min: 8, max: 24 } as const;

const clampInt = (v: unknown, min: number, max: number, fallback: number) => {
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback;
};

export function sanitizeAppSettings(raw: unknown): AppSettings {
  const v = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
  const d = DEFAULT_APP_SETTINGS;
  const budget = Number(v.monthlyBudgetEur);
  return {
    monthlyBudgetEur: Number.isFinite(budget) && budget >= 0 ? budget : d.monthlyBudgetEur,
    model: typeof v.model === 'string' ? v.model : d.model,
    analysisFrequency: v.analysisFrequency === 'demand' ? 'demand' : 'every',
    coachDepth: clampInt(v.coachDepth, DEPTH_LIMITS.min, DEPTH_LIMITS.max, d.coachDepth),
    reviewDepth: clampInt(v.reviewDepth, DEPTH_LIMITS.min, DEPTH_LIMITS.max, d.reviewDepth),
    sound: typeof v.sound === 'boolean' ? v.sound : d.sound,
    playerName:
      typeof v.playerName === 'string' && v.playerName.trim()
        ? v.playerName.trim().slice(0, 40)
        : d.playerName,
  };
}
