import type { Move } from 'chess.js';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PromotionPiece } from '../board/interaction';
import { getBot, DRAW_OFFER_RULES } from '../bots/bots';
import { botEngineOptions, botMultiPv, chooseBotMove, humanDelay } from '../bots/botMove';
import { winnerResult, type Color } from '../chess/game';
import { playMoveSound } from '../chess/sound';
import { useChessGame, type ChessGame } from '../chess/useChessGame';
import type { StockfishEngine } from '../engine/engine';
import { useEngine } from '../engine/useEngine';
import { getCadence } from './cadences';
import { timeoutResult } from './clock';
import type { GameRecord } from './record';
import { useClock, type ClockControls } from './useClock';

export interface GameSessionOptions {
  sound: boolean;
  /** Called whenever the game changes (move played or game over). */
  onChange?: (record: GameRecord) => void;
}

export interface GameSession {
  record: GameRecord;
  game: ChessGame;
  bot: ReturnType<typeof getBot>;
  playerColor: Color;
  botColor: Color;
  clock: ClockControls;
  botThinking: boolean;
  /** Engine reserved for analysis (eval bar, coach, draw offers). */
  analysisEngine: StockfishEngine | null;
  playMove: (from: string, to: string, promotion?: PromotionPiece) => Move | null;
  resign: () => void;
  offerDraw: () => Promise<boolean>;
}

function soundFor(move: Move, over: boolean): 'move' | 'capture' | 'end' {
  if (over) return 'end';
  return move.captured ? 'capture' : 'move';
}

/** Everything a game against a bot needs: rules, bot replies, clocks, end of game, saving. */
export function useGameSession(record: GameRecord, options: GameSessionOptions): GameSession {
  const bot = getBot(record.botId);
  const playerColor = record.playerColor;
  const botColor: Color = playerColor === 'w' ? 'b' : 'w';
  const game = useChessGame(record.pgn || undefined);
  const { finish, moveUci, move } = game;
  const [botThinking, setBotThinking] = useState(false);
  const optionsRef = useRef(options);
  const fenRef = useRef(game.fen);

  useEffect(() => {
    optionsRef.current = options;
    fenRef.current = game.fen;
  });

  const alreadyOver = record.result !== null;

  const clock = useClock(alreadyOver ? null : getCadence(record.cadence), (flagged) => {
    finish(timeoutResult(fenRef.current, flagged), 'timeout');
  });
  const { start: startClock, press: pressClock, stop: stopClock, enabled: clockEnabled } = clock;

  const botEngine = useEngine(async (engine) => {
    for (const [name, value] of botEngineOptions(bot)) await engine.setOption(name, value);
    await engine.newGame();
  });
  const analysisEngine = useEngine();

  // Start the clock of the side to move once, when the page opens.
  const clockStarted = useRef(false);
  useEffect(() => {
    if (clockStarted.current || game.status.over || !clockEnabled) return;
    clockStarted.current = true;
    startClock(game.turn);
  }, [clockEnabled, game.status.over, game.turn, startClock]);

  // Stop the clock and play the final sound when the game ends.
  useEffect(() => {
    if (game.status.over) stopClock();
  }, [game.status.over, stopClock]);

  const afterMove = useCallback(
    (played: Move, over: boolean) => {
      pressClock(played.color);
      if (optionsRef.current.sound) playMoveSound(soundFor(played, over));
    },
    [pressClock],
  );

  // Bot reply.
  useEffect(() => {
    if (!botEngine || game.status.over || game.turn !== botColor) return;
    const controller = new AbortController();
    let timer: number | undefined;
    const started = performance.now();
    const movetime = bot.engine.movetime;
    // Deferred so the state update does not run synchronously inside the effect.
    queueMicrotask(() => {
      if (!controller.signal.aborted) setBotThinking(true);
    });
    botEngine
      .analyse({ fen: game.fen, movetime, multipv: botMultiPv(bot) }, { signal: controller.signal })
      .then((result) => {
        if (controller.signal.aborted) return;
        const uci = chooseBotMove(bot, result.bestmove, result.lines);
        const delay = humanDelay(bot, performance.now() - started);
        timer = window.setTimeout(() => {
          setBotThinking(false);
          if (!uci || controller.signal.aborted) return;
          const played = moveUci(uci);
          if (played) afterMove(played, false);
        }, delay);
      })
      .catch((error: unknown) => {
        setBotThinking(false);
        console.error('Le bot n’a pas pu jouer', error);
      });
    return () => {
      controller.abort();
      if (timer) window.clearTimeout(timer);
    };
  }, [afterMove, bot, botColor, botEngine, game.fen, game.status.over, game.turn, moveUci]);

  const playMove = useCallback(
    (from: string, to: string, promotion?: PromotionPiece) => {
      if (game.turn !== playerColor) return null;
      const played = move(from, to, promotion);
      if (played) afterMove(played, false);
      return played;
    },
    [afterMove, game.turn, move, playerColor],
  );

  const resign = useCallback(() => {
    finish(winnerResult(botColor), 'resign');
  }, [botColor, finish]);

  const offerDraw = useCallback(async () => {
    if (game.status.over || game.history.length < DRAW_OFFER_RULES.minPly || !analysisEngine) {
      return false;
    }
    const result = await analysisEngine.analyse({ fen: game.fen, depth: DRAW_OFFER_RULES.depth });
    const score = result.lines[0]?.scoreWhite;
    const balanced = score?.kind === 'cp' && Math.abs(score.value) <= DRAW_OFFER_RULES.maxAbsEvalCp;
    if (balanced) finish('1/2-1/2', 'agreement');
    return balanced;
  }, [analysisEngine, finish, game.fen, game.history.length, game.status.over]);

  const current = useMemo<GameRecord>(
    () => ({
      ...record,
      pgn: game.pgn,
      result: game.status.result,
      endReason: game.status.reason,
      endedAt: game.status.over ? (record.endedAt ?? new Date().toISOString()) : null,
    }),
    [game.pgn, game.status, record],
  );

  // Save after every change.
  const lastSaved = useRef<string>('');
  useEffect(() => {
    const key = `${current.pgn}|${current.result ?? ''}|${current.endReason ?? ''}`;
    if (key === lastSaved.current) return;
    const firstRun = lastSaved.current === '';
    lastSaved.current = key;
    if (!firstRun || current.pgn !== record.pgn) optionsRef.current.onChange?.(current);
    if (game.status.over && !firstRun && optionsRef.current.sound) playMoveSound('end');
  }, [current, game.status.over, record.pgn]);

  return {
    record: current,
    game,
    bot,
    playerColor,
    botColor,
    clock,
    botThinking,
    analysisEngine,
    playMove,
    resign,
    offerDraw,
  };
}
