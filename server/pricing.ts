/**
 * Claude API prices in US dollars per million tokens.
 * Checked on 2026-12-12 at https://platform.claude.com/docs/en/about-claude/pricing
 * Update the date with the values.
 */
export const PRICING_CHECKED_ON = '2026-12-12';
export const PRICING_SOURCE = 'https://platform.claude.com/docs/en/about-claude/pricing';

export interface ModelPrice {
  id: string;
  label: string;
  input: number;
  output: number;
  /** 5-minute cache write. */
  cacheWrite: number;
  cacheRead: number;
  /** Prices above a prompt size, when the model has a second tier. */
  longContext?: { aboveTokens: number; input: number; output: number };
}

export const MODELS: readonly ModelPrice[] = [
  {
    id: 'claude-haiku-5-5',
    label: 'Claude Haiku 5.5',
    input: 0.1,
    output: 0.5,
    cacheWrite: 0.125,
    cacheRead: 0.01,
    longContext: { aboveTokens: 100_000, input: 0.5, output: 2.5 },
  },
  {
    id: 'claude-sonnet-5-5',
    label: 'Claude Sonnet 5.5',
    input: 2,
    output: 10,
    cacheWrite: 2.5,
    cacheRead: 0.1,
  },
  {
    id: 'claude-opus-5-5',
    label: 'Claude Opus 5.5',
    input: 4,
    output: 20,
    cacheWrite: 5,
    cacheRead: 0.2,
  },
  {
    id: 'claude-fable-5-2',
    label: 'Claude Fable 5.2',
    input: 8,
    output: 40,
    cacheWrite: 10,
    cacheRead: 0.2,
  },
  {
    id: 'claude-sonnet-5',
    label: 'Claude Sonnet 5',
    input: 2,
    output: 10,
    cacheWrite: 2.5,
    cacheRead: 0.2,
  },
  {
    id: 'claude-opus-5',
    label: 'Claude Opus 5',
    input: 5,
    output: 25,
    cacheWrite: 6.25,
    cacheRead: 0.5,
  },
  {
    id: 'claude-opus-4-8',
    label: 'Claude Opus 4.8',
    input: 5,
    output: 25,
    cacheWrite: 6.25,
    cacheRead: 0.5,
  },
  {
    id: 'claude-sonnet-4-6',
    label: 'Claude Sonnet 4.6',
    input: 3,
    output: 15,
    cacheWrite: 3.75,
    cacheRead: 0.3,
  },
  {
    id: 'claude-haiku-4-5',
    label: 'Claude Haiku 4.5',
    input: 1,
    output: 5,
    cacheWrite: 1.25,
    cacheRead: 0.1,
  },
];

/** Model used when nothing is configured: the most capable default. */
export const DEFAULT_MODEL = 'claude-opus-5-5';

export function getModelPrice(id: string): ModelPrice | null {
  return MODELS.find((m) => m.id === id) ?? null;
}

export interface TokenUsage {
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens?: number;
  cacheWriteTokens?: number;
}

/** Cost of one call in US dollars. Throws for an unknown model. */
export function costUsd(model: string, usage: TokenUsage): number {
  const price = getModelPrice(model);
  if (!price) throw new Error(`Prix inconnu pour le modèle ${model}`);
  const cacheRead = usage.cacheReadTokens ?? 0;
  const cacheWrite = usage.cacheWriteTokens ?? 0;
  const promptSize = usage.inputTokens + cacheRead + cacheWrite;
  const long = price.longContext && promptSize > price.longContext.aboveTokens;
  const input = long ? price.longContext!.input : price.input;
  const output = long ? price.longContext!.output : price.output;
  return (
    (usage.inputTokens * input +
      usage.outputTokens * output +
      cacheRead * price.cacheRead +
      cacheWrite * price.cacheWrite) /
    1_000_000
  );
}

export function usdToEur(usd: number, rate: number): number {
  return usd * rate;
}
