import type { AppConfig } from './config';
import type { Db } from './db/database';
import { AnthropicProvider } from './llm/anthropic';
import { LlmNotConfiguredError, type LLMProvider } from './llm/provider';
import { DEFAULT_MODEL, getModelPrice } from './pricing';
import { loadSettings } from './repos/settings';

/** Everything a route needs. Tests build one with an in-memory DB and a fake provider. */
export interface ServerContext {
  config: AppConfig;
  db: Db;
  /** Creates the provider for a model; throws LlmNotConfiguredError without a key. */
  providerFor: (model: string) => LLMProvider;
}

export function anthropicProviderFactory(config: AppConfig) {
  return (model: string): LLMProvider => {
    if (!config.anthropicApiKey) throw new LlmNotConfiguredError();
    return new AnthropicProvider(config.anthropicApiKey, model);
  };
}

export function userSettings(ctx: ServerContext) {
  return loadSettings(ctx.db, ctx.config.userId, { monthlyBudgetEur: ctx.config.monthlyBudgetEur });
}

/** Model in use: settings first, then LLM_MODEL, then the default. Unknown ids fall back. */
export function activeModel(ctx: ServerContext): string {
  for (const candidate of [userSettings(ctx).model, ctx.config.llmModel]) {
    if (candidate && getModelPrice(candidate)) return candidate;
  }
  return DEFAULT_MODEL;
}
