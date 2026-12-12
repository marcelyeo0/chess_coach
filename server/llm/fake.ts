import type { z } from 'zod';
import type { LLMProvider, LlmPrompt, LlmResult, LlmUsage } from './provider';

/** Test double: returns queued answers (raw JSON values) and records the prompts. */
export class FakeProvider implements LLMProvider {
  readonly name = 'fake';
  readonly prompts: LlmPrompt[] = [];
  private readonly answers: unknown[];

  constructor(
    answers: unknown[],
    private readonly usage: Partial<LlmUsage> = {},
  ) {
    this.answers = [...answers];
  }

  complete<S extends z.ZodType>(prompt: LlmPrompt, schema: S): Promise<LlmResult<z.infer<S>>> {
    this.prompts.push(prompt);
    if (this.answers.length === 0) return Promise.reject(new Error('FakeProvider: no answer left'));
    const raw = this.answers.shift();
    if (raw instanceof Error) return Promise.reject(raw);
    const parsed = schema.safeParse(raw);
    return Promise.resolve({
      data: parsed.success ? (parsed.data as z.infer<S>) : null,
      usage: {
        model: 'claude-haiku-5-5',
        inputTokens: 1000,
        outputTokens: 200,
        cacheReadTokens: 0,
        cacheWriteTokens: 0,
        ...this.usage,
      },
    });
  }
}
