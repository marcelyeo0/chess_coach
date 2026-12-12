import { Chess, type Move } from 'chess.js';
import { useCallback, useMemo, useState } from 'react';
import type { PromotionPiece } from '../board/interaction';
import {
  applyMove,
  applyUci,
  checkSquare,
  gameStatus,
  legalDests,
  type EndReason,
  type GameResult,
  type GameStatus,
} from './game';

export interface ChessGame {
  fen: string;
  pgn: string;
  turn: 'w' | 'b';
  history: Move[];
  lastMove: { from: string; to: string } | null;
  dests: Map<string, string[]>;
  check: string | null;
  status: GameStatus;
  move: (from: string, to: string, promotion?: PromotionPiece) => Move | null;
  moveUci: (uci: string) => Move | null;
  /** Ends the game for a reason the rules do not see (time, resignation, agreement). */
  finish: (result: GameResult, reason: EndReason) => void;
  load: (pgn: string) => void;
}

function loadChess(pgn?: string): Chess {
  const chess = new Chess();
  if (pgn) chess.loadPgn(pgn);
  return chess;
}

/** Game state backed by chess.js. The Chess instance is mutated, `version` drives re-renders. */
export function useChessGame(initialPgn?: string): ChessGame {
  const [state, setState] = useState(() => ({ chess: loadChess(initialPgn), version: 0 }));
  const [outcome, setOutcome] = useState<GameStatus | null>(null);
  const { chess, version } = state;

  const derived = useMemo(() => {
    const history = chess.history({ verbose: true });
    const last = history.at(-1);
    return {
      fen: chess.fen(),
      pgn: chess.pgn(),
      turn: chess.turn(),
      history,
      lastMove: last ? { from: last.from, to: last.to } : null,
      dests: legalDests(chess),
      check: checkSquare(chess),
      rules: gameStatus(chess),
    };
    // `version` changes whenever the mutable chess instance does.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chess, version]);

  const status = outcome ?? derived.rules;

  const bump = useCallback(() => setState((s) => ({ ...s, version: s.version + 1 })), []);

  const move = useCallback(
    (from: string, to: string, promotion?: PromotionPiece) => {
      if (outcome || chess.isGameOver()) return null;
      const played = applyMove(chess, from, to, promotion);
      if (played) bump();
      return played;
    },
    [bump, chess, outcome],
  );

  const moveUci = useCallback(
    (uci: string) => {
      if (outcome || chess.isGameOver()) return null;
      const played = applyUci(chess, uci);
      if (played) bump();
      return played;
    },
    [bump, chess, outcome],
  );

  const finish = useCallback((result: GameResult, reason: EndReason) => {
    setOutcome({ over: true, result, reason });
  }, []);

  const load = useCallback((pgn: string) => {
    setOutcome(null);
    setState((s) => ({ chess: loadChess(pgn), version: s.version + 1 }));
  }, []);

  return {
    fen: derived.fen,
    pgn: derived.pgn,
    turn: derived.turn,
    history: derived.history,
    lastMove: derived.lastMove,
    dests: status.over ? new Map() : derived.dests,
    check: derived.check,
    status,
    move,
    moveUci,
    finish,
    load,
  };
}
