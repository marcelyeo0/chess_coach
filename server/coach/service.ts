import type {
  CoachExplanation,
  CoachOutput,
  CoachRequest,
  CoachResponse,
} from '../../shared/coach';
import { coachOutputSchema } from '../../shared/coach';
import { activeModel, type ServerContext } from '../context';
import { recordCall } from '../repos/llmCalls';
import { buildCoachPrompt } from './prompt';

/** Keeps the engine's moves: notes are matched by position, extra LLM steps are dropped. */
export function alignExplanations(request: CoachRequest, output: CoachOutput): CoachExplanation[] {
  return request.lines.map((line, i) => {
    const scenario = output.scenarios[i];
    return {
      name: scenario?.name.trim() || `Ligne ${i + 1}`,
      tag: scenario?.tag.trim() ?? '',
      risk: scenario?.risk.trim() ?? '',
      notes: line.san.map((_, j) => scenario?.steps[j]?.note.trim() ?? ''),
    };
  });
}

export function coachCacheKey(model: string, request: CoachRequest): string {
  return [model, request.fen, ...request.lines.map((l) => l.san.join(' '))].join('|');
}

const memoryCache = new Map<string, CoachExplanation[]>();

export function clearCoachMemoryCache() {
  memoryCache.clear();
}

/**
 * Explains Stockfish's lines. Cached by position and lines (memory, then SQLite).
 * An invalid output is retried once; after that the lines are shown without explanations.
 */
export async function explainLines(
  ctx: ServerContext,
  request: CoachRequest,
): Promise<CoachResponse> {
  const { userId, usdToEur } = ctx.config;
  const model = activeModel(ctx);
  const key = coachCacheKey(model, request);

  const inMemory = memoryCache.get(`${userId}|${key}`);
  if (inMemory) return { explanations: inMemory, cached: true, costEur: 0 };

  const stored = ctx.db
    .prepare('SELECT response_json FROM coach_cache WHERE user_id = ? AND cache_key = ?')
    .get(userId, key) as { response_json: string } | undefined;
  if (stored) {
    const explanations = JSON.parse(stored.response_json) as CoachExplanation[];
    memoryCache.set(`${userId}|${key}`, explanations);
    return { explanations, cached: true, costEur: 0 };
  }

  const provider = ctx.providerFor(model);
  const prompt = buildCoachPrompt(request);
  let costEur = 0;
  for (let attempt = 0; attempt < 2; attempt++) {
    const result = await provider.complete(prompt, coachOutputSchema);
    costEur += recordCall(ctx.db, {
      userId,
      gameId: request.gameId,
      kind: 'coach',
      usage: result.usage,
      usdToEur,
    }).costEur;
    if (result.data && result.data.scenarios.length > 0) {
      const explanations = alignExplanations(request, result.data);
      ctx.db
        .prepare(
          `INSERT OR REPLACE INTO coach_cache (user_id, cache_key, response_json, created_at)
           VALUES (?, ?, ?, ?)`,
        )
        .run(userId, key, JSON.stringify(explanations), new Date().toISOString());
      memoryCache.set(`${userId}|${key}`, explanations);
      return { explanations, cached: false, costEur };
    }
  }
  return { explanations: null, cached: false, costEur };
}
