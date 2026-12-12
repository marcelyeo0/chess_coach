import { describe, expect, it } from 'vitest';
import type { PvLine } from '../engine/engine';
import { BOTS, getBot, STOCKFISH_MIN_ELO } from './bots';
import { botEngineOptions, botMultiPv, chooseBotMove, humanDelay } from './botMove';

const line = (multipv: number, move: string): PvLine => ({
  multipv,
  depth: 8,
  score: { kind: 'cp', value: 0 },
  scoreWhite: { kind: 'cp', value: 0 },
  pv: [move],
});
const LINES = [line(1, 'e2e4'), line(2, 'd2d4'), line(3, 'c2c4'), line(4, 'g1f3'), line(5, 'b1c3')];

describe('bot configuration', () => {
  it('has the five bots with increasing strength', () => {
    expect(BOTS.map((b) => [b.name, b.elo])).toEqual([
      ['Bot Pion', 600],
      ['Bot Cavalier', 1000],
      ['Bot Fou', 1400],
      ['Bot Tour', 1800],
      ['Bot Roi', 2400],
    ]);
  });

  it('uses Skill Level below the engine minimum Elo and UCI_Elo above', () => {
    for (const bot of BOTS) {
      const options = Object.fromEntries(botEngineOptions(bot));
      if (bot.elo < STOCKFISH_MIN_ELO) {
        expect(options.UCI_LimitStrength).toBe(false);
        expect(options['Skill Level']).toBeLessThan(20);
      } else {
        expect(options).toMatchObject({ UCI_LimitStrength: true, UCI_Elo: bot.elo });
      }
    }
  });

  it('falls back to the default bot for unknown ids', () => {
    expect(getBot('inconnu').id).toBe('fou');
    expect(getBot('roi').elo).toBe(2400);
  });
});

describe('chooseBotMove', () => {
  const pion = getBot('pion');

  it('plays the best move when the random draw does not trigger', () => {
    expect(chooseBotMove(pion, 'e2e4', LINES, () => 0.99)).toBe('e2e4');
  });

  it('picks among the top N when the random draw triggers', () => {
    const draws = [0.1, 0.7];
    expect(chooseBotMove(pion, 'e2e4', LINES, () => draws.shift() ?? 0)).toBe('g1f3');
  });

  it('always plays the engine move for strength-limited bots', () => {
    expect(chooseBotMove(getBot('roi'), 'e2e4', LINES, () => 0)).toBe('e2e4');
    expect(botMultiPv(getBot('roi'))).toBe(1);
    expect(botMultiPv(pion)).toBe(5);
  });

  it('falls back to the first line when bestmove is missing', () => {
    expect(chooseBotMove(getBot('fou'), null, LINES)).toBe('e2e4');
    expect(chooseBotMove(getBot('fou'), null, [])).toBeNull();
  });
});

describe('humanDelay', () => {
  it('subtracts the thinking time from the target pause', () => {
    const bot = getBot('fou');
    expect(humanDelay(bot, 100, () => 0)).toBe(bot.humanDelayMs[0] - 100);
    expect(humanDelay(bot, 10_000, () => 1)).toBe(0);
  });
});
