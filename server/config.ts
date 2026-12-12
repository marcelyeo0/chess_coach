import { z } from 'zod';

/** Empty strings in .env are treated as "not set". */
const optional = <T extends z.ZodTypeAny>(schema: T) =>
  z.preprocess((value) => (value === '' ? undefined : value), schema.optional());

const envSchema = z.object({
  ANTHROPIC_API_KEY: optional(z.string()),
  LLM_MODEL: optional(z.string()),
  PORT: optional(z.coerce.number().int().positive()),
  DATABASE_PATH: optional(z.string()),
  APP_USER_ID: optional(z.string()),
  MONTHLY_BUDGET_EUR: optional(z.coerce.number().nonnegative()),
  USD_TO_EUR: optional(z.coerce.number().positive()),
});

export interface AppConfig {
  anthropicApiKey: string | undefined;
  llmModel: string | undefined;
  port: number;
  databasePath: string;
  /** Single user for the personal version. Kept configurable for a future multi-user version. */
  userId: string;
  monthlyBudgetEur: number;
  usdToEur: number;
}

export const DEFAULTS = {
  port: 8787,
  databasePath: './data/coach64.db',
  userId: 'me',
  monthlyBudgetEur: 5,
  usdToEur: 0.92,
} as const;

/** Builds the server configuration from environment variables. */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const parsed = envSchema.parse(env);
  return {
    anthropicApiKey: parsed.ANTHROPIC_API_KEY,
    llmModel: parsed.LLM_MODEL,
    port: parsed.PORT ?? DEFAULTS.port,
    databasePath: parsed.DATABASE_PATH ?? DEFAULTS.databasePath,
    userId: parsed.APP_USER_ID ?? DEFAULTS.userId,
    monthlyBudgetEur: parsed.MONTHLY_BUDGET_EUR ?? DEFAULTS.monthlyBudgetEur,
    usdToEur: parsed.USD_TO_EUR ?? DEFAULTS.usdToEur,
  };
}
