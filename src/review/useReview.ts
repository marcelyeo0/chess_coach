import { Chess } from 'chess.js';
import { useEffect, useState } from 'react';
import type { ReviewAnalysis, ReviewExplanations } from '../../shared/review';
import { api, ApiError } from '../api/client';
import { gameFens } from '../chess/game';
import { useEngine } from '../engine/useEngine';
import { saveGame } from '../game/persistence';
import type { GameRecord } from '../game/record';
import { loadOpeningBook, type OpeningBook } from '../openings/book';
import { frenchOpeningName } from '../openings/french';
import { analyzeGame } from './analyzeGame';
import { buildReview } from './buildReview';
import { buildExplainRequest } from './reviewText';

export type ReviewPhase = 'loading' | 'analysing' | 'ready' | 'error';

export interface ReviewState {
  phase: ReviewPhase;
  progress: { done: number; total: number };
  analysis: ReviewAnalysis | null;
  explanations: ReviewExplanations | null;
  explainStatus: 'idle' | 'loading' | 'ready' | 'failed';
  message: string | null;
  costEur: number;
  opening: string | null;
}

function replay(pgn: string) {
  const chess = new Chess();
  if (pgn.trim()) chess.loadPgn(pgn);
  const history = chess.history({ verbose: true });
  return { history, fens: gameFens(history, chess.fen()) };
}

async function safeBook(): Promise<OpeningBook | null> {
  try {
    return await loadOpeningBook();
  } catch {
    return null;
  }
}

/**
 * Review of a game: engine analysis (stored on the server, so it runs once),
 * then one grouped LLM call for explanations (cached on the server too).
 */
export function useReview(
  record: GameRecord,
  { depth, playerRating }: { depth: number; playerRating: number },
): ReviewState {
  const engine = useEngine();
  const [state, setState] = useState<ReviewState>({
    phase: 'loading',
    progress: { done: 0, total: 0 },
    analysis: null,
    explanations: null,
    explainStatus: 'idle',
    message: null,
    costEur: 0,
    opening: null,
  });

  useEffect(() => {
    if (!engine) return;
    const controller = new AbortController();
    const update = (patch: Partial<ReviewState>) => {
      if (!controller.signal.aborted) setState((s) => ({ ...s, ...patch }));
    };

    async function run() {
      const { history, fens } = replay(record.pgn);
      const book = await safeBook();
      const found = book?.current(fens.slice(1));
      const opening = found ? `${frenchOpeningName(found.name)} (${found.eco})` : null;
      update({ opening });

      let online = true;
      await saveGame(record, { immediate: true });
      let stored = null;
      try {
        stored = await api.review(record.id);
      } catch {
        online = false;
      }
      update({ costEur: stored?.costEur ?? 0, explanations: stored?.explanations ?? null });

      let analysis = stored?.analysis ?? null;
      if (!analysis || analysis.moves.length !== history.length) {
        update({ phase: 'analysing', progress: { done: 0, total: fens.length } });
        const evals = await analyzeGame(engine!, fens, {
          depth,
          signal: controller.signal,
          onProgress: (done, total) => update({ progress: { done, total } }),
        });
        analysis = buildReview(fens, history, evals, { book, depth });
        if (online) await api.saveAnalysis(record.id, analysis).catch(() => undefined);
      }
      update({ phase: 'ready', analysis });

      if (stored?.explanations) {
        update({ explainStatus: 'ready' });
        return;
      }
      if (!online || history.length === 0) return;
      update({ explainStatus: 'loading' });
      try {
        const result = await api.explainReview(
          record.id,
          buildExplainRequest(record, analysis.moves, { playerRating, opening }),
        );
        update({
          explanations: result.explanations,
          explainStatus: result.explanations ? 'ready' : 'failed',
          costEur: result.totalCostEur,
          message: result.explanations
            ? null
            : 'Le coach n’a pas pu rédiger les explications : voici l’analyse du moteur.',
        });
      } catch (error) {
        update({
          explainStatus: 'failed',
          message: error instanceof ApiError ? error.message : 'Le serveur ne répond pas.',
        });
      }
    }

    run().catch((error: unknown) => {
      if (controller.signal.aborted) return;
      console.error(error);
      update({ phase: 'error', message: 'L’analyse de la partie a échoué.' });
    });
    return () => controller.abort();
    // The review runs once per game and engine.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine, record.id]);

  return state;
}
