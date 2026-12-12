import type { PieceCode } from '../board/geometry';

/**
 * Every bot setting lives here.
 *
 * Bots at or above Stockfish's minimum UCI_Elo use UCI_LimitStrength + UCI_Elo.
 * Stockfish 19 Lite accepts UCI_Elo from 1320 to 3190 (checked with the `uci` command),
 * so weaker bots use Skill Level, a short think time and a chance to play one of the
 * top N moves instead of the best one.
 */
export const STOCKFISH_MIN_ELO = 1320;

export type BotId = 'pion' | 'cavalier' | 'fou' | 'tour' | 'roi';

export type BotEngineConfig =
  | {
      mode: 'elo';
      elo: number;
      /** Think time per move, in ms. */
      movetime: number;
    }
  | {
      mode: 'skill';
      skillLevel: number;
      movetime: number;
      /** Number of candidate lines requested from the engine. */
      topN: number;
      /** Probability of playing a random move among the top N instead of the best one. */
      randomProbability: number;
    };

export interface Bot {
  id: BotId;
  name: string;
  elo: number;
  level: string;
  levelColor: string;
  description: string;
  /** Avatar piece (cburnett). */
  piece: PieceCode;
  engine: BotEngineConfig;
  /** "Human" pause before the move appears, in ms (think time included). */
  humanDelayMs: [number, number];
}

export const BOTS: readonly Bot[] = [
  {
    id: 'pion',
    name: 'Bot Pion',
    elo: 600,
    level: 'Débutant',
    levelColor: '#96bc4b',
    description: 'Fait des erreurs simples, idéal pour tester une ouverture.',
    piece: 'bP',
    engine: { mode: 'skill', skillLevel: 0, movetime: 60, topN: 5, randomProbability: 0.55 },
    humanDelayMs: [700, 1600],
  },
  {
    id: 'cavalier',
    name: 'Bot Cavalier',
    elo: 1000,
    level: 'Novice',
    levelColor: '#96bc4b',
    description: 'Aime les fourchettes et les attaques rapides.',
    piece: 'bN',
    engine: { mode: 'skill', skillLevel: 3, movetime: 120, topN: 3, randomProbability: 0.3 },
    humanDelayMs: [700, 1500],
  },
  {
    id: 'fou',
    name: 'Bot Fou',
    elo: 1400,
    level: 'Intermédiaire',
    levelColor: '#f7c631',
    description: 'Connaît les pièges d’ouverture classiques.',
    piece: 'bB',
    engine: { mode: 'elo', elo: 1400, movetime: 300 },
    humanDelayMs: [600, 1400],
  },
  {
    id: 'tour',
    name: 'Bot Tour',
    elo: 1800,
    level: 'Avancé',
    levelColor: '#ff9a3c',
    description: 'Solide en finale, punit les imprécisions.',
    piece: 'bR',
    engine: { mode: 'elo', elo: 1800, movetime: 600 },
    humanDelayMs: [500, 1200],
  },
  {
    id: 'roi',
    name: 'Bot Roi',
    elo: 2400,
    level: 'Expert',
    levelColor: '#ff7b6e',
    description: 'Moteur à pleine puissance, sans pitié.',
    piece: 'bK',
    engine: { mode: 'elo', elo: 2400, movetime: 1000 },
    humanDelayMs: [400, 1000],
  },
];

export const DEFAULT_BOT_ID: BotId = 'fou';

/** The bot accepts a draw offer when the game is advanced and the position is balanced. */
export const DRAW_OFFER_RULES = {
  /** Maximum absolute evaluation (centipawns) to accept. */
  maxAbsEvalCp: 30,
  /** Minimum number of half-moves played. */
  minPly: 40,
  depth: 14,
} as const;

export function getBot(id: string | undefined | null): Bot {
  return BOTS.find((b) => b.id === id) ?? (BOTS.find((b) => b.id === DEFAULT_BOT_ID) as Bot);
}
