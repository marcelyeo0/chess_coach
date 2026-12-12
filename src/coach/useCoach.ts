import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CoachExplanation } from '../../shared/coach';
import { api, ApiError } from '../api/client';
import type { LiveAnalysis } from '../analysis/useLiveAnalysis';
import type { Color } from '../chess/game';
import { frenchOpeningName } from '../openings/french';
import type { OpeningBook } from '../openings/book';
import { buildScenarioLines, type ScenarioLine } from './lines';

export type CoachStatus =
  'off' | 'waiting' | 'engine' | 'ready-to-ask' | 'loading' | 'ready' | 'failed';

export interface Scenario extends ScenarioLine {
  name: string;
  /** ECO code when the name comes from the opening book. */
  eco: string | null;
  tag: string;
  risk: string;
  notes: string[];
}

export interface CoachState {
  status: CoachStatus;
  scenarios: Scenario[];
  /** Message for "failed" (no key, network error…) or invalid explanations. */
  message: string | null;
  depth: number;
  /** Increments after each paid call, to refresh the usage card. */
  callCount: number;
  /** Asks the LLM now (frequency "on demand"). */
  analyse: () => void;
}

interface Explained {
  fen: string;
  explanations: CoachExplanation[] | null;
  message: string | null;
  status: 'ready' | 'failed';
}

export function mergeScenarios(
  lines: readonly ScenarioLine[],
  explanations: readonly CoachExplanation[] | null,
): Scenario[] {
  return lines.map((line, i) => {
    const explanation = explanations?.[i];
    return {
      ...line,
      name: line.opening
        ? frenchOpeningName(line.opening.name)
        : (explanation?.name ?? `Scénario ${i + 1}`),
      eco: line.opening?.eco ?? null,
      tag: explanation?.tag ?? '',
      risk: explanation?.risk ?? '',
      notes: line.steps.map((_, j) => explanation?.notes[j] ?? ''),
    };
  });
}

/** Coach of the coached game: Stockfish lines explained by the LLM on the player's turn. */
export function useCoach({
  enabled,
  gameId,
  fen,
  playerColor,
  playerRating,
  turn,
  analysis,
  book,
  opening,
  autoExplain,
}: {
  enabled: boolean;
  gameId: string;
  fen: string;
  playerColor: Color;
  playerRating: number;
  turn: Color;
  analysis: LiveAnalysis;
  book: OpeningBook | null;
  opening: string | null;
  autoExplain: boolean;
}): CoachState {
  const myTurn = enabled && turn === playerColor;
  const lines = useMemo(
    () =>
      myTurn && analysis.done && analysis.result
        ? buildScenarioLines(fen, analysis.result.lines, { book })
        : [],
    [analysis.done, analysis.result, book, fen, myTurn],
  );
  const [explained, setExplained] = useState<Explained | null>(null);
  const [loadingFen, setLoadingFen] = useState<string | null>(null);
  const [callCount, setCallCount] = useState(0);
  const [requested, setRequested] = useState<string | null>(null);

  const current = explained?.fen === fen ? explained : null;
  // Position to explain now; the request below only restarts when it changes.
  const askFen = lines.length > 0 && !current && (autoExplain || requested === fen) ? fen : null;

  const requestRef = useRef({ gameId, playerColor, playerRating, opening, lines });
  useEffect(() => {
    requestRef.current = { gameId, playerColor, playerRating, opening, lines };
  });

  useEffect(() => {
    if (!askFen) return;
    let cancelled = false;
    const latest = requestRef.current;
    const request = {
      gameId: latest.gameId,
      fen: askFen,
      playerColor: latest.playerColor,
      playerRating: Math.max(100, Math.min(3500, Math.round(latest.playerRating))),
      opening: latest.opening,
      lines: latest.lines.map((line) => ({
        san: line.steps.map((s) => s.san),
        eval: line.evalText,
      })),
    };
    queueMicrotask(() => {
      if (!cancelled) setLoadingFen(askFen);
    });
    api
      .coach(request)
      .then((response) => {
        if (cancelled) return;
        setExplained({
          fen: askFen,
          explanations: response.explanations,
          message: response.explanations
            ? null
            : 'Explications indisponibles pour cette position : voici les lignes du moteur.',
          status: 'ready',
        });
        if (!response.cached) setCallCount((n) => n + 1);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        const message =
          error instanceof ApiError ? error.message : 'Le serveur du coach ne répond pas.';
        setExplained({ fen: askFen, explanations: null, message, status: 'failed' });
      });
    return () => {
      cancelled = true;
    };
  }, [askFen]);

  const analyse = useCallback(() => setRequested(fen), [fen]);

  let status: CoachStatus;
  if (!enabled) status = 'off';
  else if (!myTurn) status = 'waiting';
  else if (lines.length === 0) status = 'engine';
  else if (current) status = current.status;
  else status = askFen || loadingFen === fen ? 'loading' : 'ready-to-ask';

  return {
    status,
    scenarios: mergeScenarios(lines, current?.explanations ?? null),
    message: current?.message ?? null,
    depth: analysis.result?.depth ?? 0,
    callCount,
    analyse,
  };
}
