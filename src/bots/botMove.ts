import type { PvLine } from '../engine/engine';
import { STOCKFISH_MIN_ELO, type Bot } from './bots';

export type Rng = () => number;

/** UCI options to send before the bot thinks. */
export function botEngineOptions(
  bot: Bot,
  minElo = STOCKFISH_MIN_ELO,
): Array<[string, string | number | boolean]> {
  const { engine } = bot;
  if (engine.mode === 'elo' && engine.elo >= minElo) {
    return [
      ['Skill Level', 20],
      ['UCI_LimitStrength', true],
      ['UCI_Elo', engine.elo],
    ];
  }
  const skill = engine.mode === 'skill' ? engine.skillLevel : 0;
  return [
    ['UCI_LimitStrength', false],
    ['Skill Level', skill],
  ];
}

/** How many candidate lines the bot asks for. */
export function botMultiPv(bot: Bot): number {
  return bot.engine.mode === 'skill' ? bot.engine.topN : 1;
}

/**
 * Picks the bot's move from the engine lines. Strong bots play the engine's choice;
 * weak bots sometimes pick another move among the top N.
 */
export function chooseBotMove(
  bot: Bot,
  bestmove: string | null,
  lines: readonly PvLine[],
  rng: Rng = Math.random,
): string | null {
  const best = bestmove ?? lines[0]?.pv[0] ?? null;
  if (bot.engine.mode !== 'skill' || lines.length < 2) return best;
  if (rng() >= bot.engine.randomProbability) return best;
  const candidates = lines
    .slice(0, bot.engine.topN)
    .map((l) => l.pv[0])
    .filter((m): m is string => Boolean(m));
  if (candidates.length === 0) return best;
  const index = Math.min(candidates.length - 1, Math.floor(rng() * candidates.length));
  return candidates[index] ?? best;
}

/** Remaining pause before showing the move, so the bot never answers instantly. */
export function humanDelay(bot: Bot, elapsedMs: number, rng: Rng = Math.random): number {
  const [min, max] = bot.humanDelayMs;
  const target = min + rng() * (max - min);
  return Math.max(0, Math.round(target - elapsedMs));
}
