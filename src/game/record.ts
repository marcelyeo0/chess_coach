import type { BotId } from '../bots/bots';
import type { EndReason, GameResult } from '../chess/game';
import type { CadenceId } from './cadences';
import { resolveColor, type GameMode, type NewGameSettings } from './settings';

/** A game as stored by the app (locally first, then on the server). */
export interface GameRecord {
  id: string;
  mode: GameMode;
  botId: BotId;
  playerColor: 'w' | 'b';
  /** null when played without a clock. */
  cadence: CadenceId | null;
  createdAt: string;
  pgn: string;
  result: GameResult | null;
  endReason: EndReason | null;
  endedAt: string | null;
}

export function createGameRecord(
  settings: NewGameSettings,
  options: { id?: string; now?: Date; rng?: () => number } = {},
): GameRecord {
  return {
    id: options.id ?? crypto.randomUUID(),
    mode: settings.mode,
    botId: settings.botId,
    playerColor: resolveColor(settings.color, options.rng),
    cadence: settings.clock ? settings.cadence : null,
    createdAt: (options.now ?? new Date()).toISOString(),
    pgn: '',
    result: null,
    endReason: null,
    endedAt: null,
  };
}

export function gamePath(record: Pick<GameRecord, 'id' | 'mode'>): string {
  return record.mode === 'coach' ? `/play/${record.id}` : `/test/${record.id}`;
}

/** Result from the player's point of view. */
export function playerOutcome(
  record: Pick<GameRecord, 'result' | 'playerColor'>,
): 'win' | 'loss' | 'draw' | null {
  if (!record.result) return null;
  if (record.result === '1/2-1/2') return 'draw';
  const whiteWon = record.result === '1-0';
  return whiteWon === (record.playerColor === 'w') ? 'win' : 'loss';
}
