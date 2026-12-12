import { useMemo } from 'react';
import { liveAccuracy } from '../analysis/liveAccuracy';
import { useLiveAnalysis, type LiveAnalysis } from '../analysis/useLiveAnalysis';
import { gameFens } from '../chess/game';
import type { Score } from '../engine/uci';
import { frenchOpeningName } from '../openings/french';
import { useOpeningBook } from '../openings/useOpeningBook';
import type { OpeningBook } from '../openings/book';
import { formatAccuracy } from '../review/accuracy';
import { ratingSummary } from '../stats/rating';
import type { DashboardProps } from '../components/game/Dashboard';
import { cadenceLabel } from './cadences';
import { listLocalGames } from './localGames';
import type { GameSession } from './useGameSession';

export interface GameInsights {
  analysis: LiveAnalysis;
  /** White-POV evaluation of the current position. */
  evalScore: Score | null;
  dashboard: DashboardProps;
  book: OpeningBook | null;
  fens: string[];
  /** French opening name with ECO code, null outside the book. */
  openingName: string | null;
}

/** Live engine evaluation, accuracy, opening name and rating for a game screen. */
export function useGameInsights(
  session: GameSession,
  { depth, multipv, enabled = true }: { depth: number; multipv: number; enabled?: boolean },
): GameInsights {
  const { game, record, playerColor } = session;
  const book = useOpeningBook();
  const fens = useMemo(() => gameFens(game.history, game.fen), [game.history, game.fen]);
  const analysis = useLiveAnalysis(session.analysisEngine, game.status.over ? null : game.fen, {
    depth,
    multipv,
    enabled,
  });

  const evals = useMemo(() => {
    const map = new Map<string, Score>();
    for (const [fen, result] of analysis.finals) {
      const score = result.lines[0]?.scoreWhite;
      if (score) map.set(fen, score);
    }
    return map;
  }, [analysis.finals]);

  const openingName = useMemo(() => {
    const found = book?.current(fens.slice(1));
    return found ? `${frenchOpeningName(found.name)} (${found.eco})` : null;
  }, [book, fens]);
  let opening = openingName ?? 'Hors répertoire';
  if (fens.length <= 1) opening = 'Position de départ';
  else if (!book) opening = '…';

  // The rating only changes when a game ends.
  const rating = useMemo(
    () => ratingSummary(listLocalGames()),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [game.status.over],
  );

  return {
    analysis,
    evalScore: analysis.result?.lines[0]?.scoreWhite ?? null,
    book,
    fens,
    openingName,
    dashboard: {
      rating: rating.rating,
      ratingDelta: rating.weekDelta,
      accuracy: formatAccuracy(liveAccuracy(fens, evals, playerColor)),
      opening,
      cadence: cadenceLabel(record.cadence),
    },
  };
}
