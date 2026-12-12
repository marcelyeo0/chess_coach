import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import type { z } from 'zod';
import type { LLMProvider, LlmPrompt, LlmResult } from './provider';

/** Models that accept the server-side refusal fallback (beta). */
const FALLBACK_MODELS = new Set([
  'claude-fable-5-2',
  'claude-fable-5-1',
  'claude-opus-5-5',
  'claude-opus-5',
  'claude-sonnet-5-5',
]);
const FALLBACK_BETA = 'server-side-fallback-2026-07-01';

/** Models without the `effort` parameter. */
const NO_EFFORT_MODELS = new Set(['claude-haiku-4-5']);

/** Anthropic implementation: structured output validated by the zod schema. */
export class AnthropicProvider implements LLMProvider {
  readonly name = 'anthropic';
  private readonly client: Anthropic;

  constructor(
    apiKey: string,
    private readonly model: string,
  ) {
    this.client = new Anthropic({ apiKey });
  }

  async complete<S extends z.ZodType>(
    prompt: LlmPrompt,
    schema: S,
  ): Promise<LlmResult<z.infer<S>>> {
    const withFallback = FALLBACK_MODELS.has(this.model);
    const response = await this.client.beta.messages.parse({
      model: this.model,
      max_tokens: prompt.maxTokens,
      system: prompt.system,
      messages: [{ role: 'user', content: prompt.user }],
      output_config: {
        format: betaZodOutputFormat(schema),
        // Explanations are short: low effort keeps thinking (and cost) small.
        ...(NO_EFFORT_MODELS.has(this.model) ? {} : { effort: 'low' as const }),
      },
      ...(withFallback ? { betas: [FALLBACK_BETA], fallbacks: 'default' as const } : {}),
    });

    const usage = response.usage;
    const refused = response.stop_reason === 'refusal' || response.stop_reason === 'max_tokens';
    return {
      data: refused ? null : ((response.parsed_output as z.infer<S> | null) ?? null),
      usage: {
        model: response.model,
        inputTokens: usage.input_tokens,
        outputTokens: usage.output_tokens,
        cacheReadTokens: usage.cache_read_input_tokens ?? 0,
        cacheWriteTokens: usage.cache_creation_input_tokens ?? 0,
      },
    };
  }
}
