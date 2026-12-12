import { loadConfig } from '../config';
import type { ServerContext } from '../context';
import { openDatabase } from '../db/database';
import { FakeProvider } from '../llm/fake';
import { LlmNotConfiguredError } from '../llm/provider';

/** In-memory server context. Pass answers to get a fake LLM, omit them for "no key". */
export function testContext(answers?: unknown[], env: NodeJS.ProcessEnv = {}) {
  const fake = answers ? new FakeProvider(answers) : null;
  const ctx: ServerContext = {
    config: loadConfig({ USD_TO_EUR: '1', ...env }),
    db: openDatabase(':memory:'),
    providerFor: () => {
      if (!fake) throw new LlmNotConfiguredError();
      return fake;
    },
  };
  return { ctx, fake };
}

/** Reads a JSON response in tests (loosely typed on purpose). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function json(response: Response | Promise<Response>): Promise<any> {
  return (await response).json();
}
