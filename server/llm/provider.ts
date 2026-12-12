import type { z } from 'zod';

/** What every LLM provider returns, whatever the vendor. */
export interface LlmUsage {
  /** Model that actually answered (may differ from the requested one after a fallback). */
  model: string;
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens: number;
  cacheWriteTokens: number;
}

export interface LlmPrompt {
  system: string;
  user: string;
  maxTokens: number;
}

export interface LlmResult<T> {
  /** Parsed and validated output; null when the model's JSON did not match the schema. */
  data: T | null;
  usage: LlmUsage;
}

/**
 * The only LLM interface the rest of the server knows. An Anthropic
 * implementation ships today; others (OpenAI, Mistral…) can be added later.
 */
export interface LLMProvider {
  readonly name: string;
  complete<S extends z.ZodType>(prompt: LlmPrompt, schema: S): Promise<LlmResult<z.infer<S>>>;
}

export class LlmNotConfiguredError extends Error {
  constructor() {
    super('Aucune clé d’API configurée côté serveur (ANTHROPIC_API_KEY dans .env).');
    this.name = 'LlmNotConfiguredError';
  }
}
