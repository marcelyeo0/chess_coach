import { getBot, type BotId } from '../bots/bots';
import { playerOutcome, type GameRecord } from '../game/record';

export interface BotStats {
  botId: BotId;
  games: number;
  wins: number;
  draws: number;
  losses: number;
}

export interface GamesSummary {
  finished: number;
  wins: number;
  draws: number;
  losses: number;
  coached: number;
  tests: number;
  byBot: BotStats[];
}

/** Totals over finished games, overall and per bot (strongest bot last). */
export function summarizeGames(games: readonly GameRecord[]): GamesSummary {
  const summary: GamesSummary = {
    finished: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    coached: 0,
    tests: 0,
    byBot: [],
  };
  const byBot = new Map<BotId, BotStats>();
  for (const game of games) {
    const outcome = playerOutcome(game);
    if (!outcome) continue;
    summary.finished++;
    if (game.mode === 'coach') summary.coached++;
    else summary.tests++;
    const bot = byBot.get(game.botId) ?? {
      botId: game.botId,
      games: 0,
      wins: 0,
      draws: 0,
      losses: 0,
    };
    bot.games++;
    if (outcome === 'win') {
      summary.wins++;
      bot.wins++;
    } else if (outcome === 'draw') {
      summary.draws++;
      bot.draws++;
    } else {
      summary.losses++;
      bot.losses++;
    }
    byBot.set(game.botId, bot);
  }
  summary.byBot = [...byBot.values()].sort((a, b) => getBot(a.botId).elo - getBot(b.botId).elo);
  return summary;
}
