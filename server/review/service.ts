import {
  explainOutputSchema,
  type ExplainRequest,
  type ReviewExplanations,
} from '../../shared/review';
import { activeModel, type ServerContext } from '../context';
import { recordCall } from '../repos/llmCalls';
import { getReview, saveExplanations } from '../repos/reviews';
import { buildExplainPrompt } from './prompt';

export interface ExplainResult {
  explanations: ReviewExplanations | null;
  cached: boolean;
  costEur: number;
}

/**
 * One grouped LLM call per review (weak moves + summary), cached in the reviews table:
 * reopening a review costs nothing. An invalid output is retried once.
 */
export async function explainReview(
  ctx: ServerContext,
  gameId: string,
  request: ExplainRequest,
): Promise<ExplainResult> {
  const { userId, usdToEur } = ctx.config;
  const stored = getReview(ctx.db, userId, gameId).explanations;
  if (stored) return { explanations: stored, cached: true, costEur: 0 };

  const provider = ctx.providerFor(activeModel(ctx));
  const prompt = buildExplainPrompt(request);
  const wanted = new Set(request.toExplain.map((m) => m.ply));
  let costEur = 0;
  for (let attempt = 0; attempt < 2; attempt++) {
    const result = await provider.complete(prompt, explainOutputSchema);
    costEur += recordCall(ctx.db, {
      userId,
      gameId,
      kind: 'review',
      usage: result.usage,
      usdToEur,
    }).costEur;
    if (result.data) {
      const byPly: Record<string, string> = {};
      for (const move of result.data.moves) {
        if (wanted.has(move.ply) && move.explanation.trim())
          byPly[move.ply] = move.explanation.trim();
      }
      const explanations = { summary: result.data.summary.trim(), byPly };
      saveExplanations(ctx.db, userId, gameId, explanations);
      return { explanations, cached: false, costEur };
    }
  }
  return { explanations: null, cached: false, costEur };
}
