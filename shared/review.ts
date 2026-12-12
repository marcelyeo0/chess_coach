import { z } from 'zod';

export const MOVE_CLASSES = [
  'book',
  'forced',
  'best',
  'good',
  'inaccuracy',
  'mistake',
  'blunder',
] as const;

const scoreSchema = z.object({ kind: z.enum(['cp', 'mate']), value: z.number() });

/** One analysed move. Scores are from White's point of view. */
export const reviewMoveSchema = z.object({
  ply: z.number().int().min(0),
  san: z.string(),
  uci: z.string(),
  mover: z.enum(['w', 'b']),
  best: z.string().nullable(),
  bestSan: z.string().nullable(),
  cls: z.enum(MOVE_CLASSES),
  /** Winning chances lost by the mover, in percentage points. */
  loss: z.number(),
  evalBefore: scoreSchema,
  evalAfter: scoreSchema,
});
export type ReviewMove = z.infer<typeof reviewMoveSchema>;

/** Engine analysis of a whole game, computed in the browser and stored on the server. */
export const reviewAnalysisSchema = z.object({
  version: z.literal(1),
  depth: z.number().int(),
  /** Evaluation of every position (start, then after each move). */
  evals: z.array(scoreSchema),
  moves: z.array(reviewMoveSchema),
  accuracy: z.object({ w: z.number().nullable(), b: z.number().nullable() }),
});
export type ReviewAnalysis = z.infer<typeof reviewAnalysisSchema>;

/** Move sent to the LLM for an explanation. */
export const explainMoveSchema = z.object({
  ply: z.number().int().min(0),
  /** "5. Cxf7" in French notation. */
  played: z.string().max(20),
  best: z.string().max(20).nullable(),
  category: z.string().max(20),
  lossPercent: z.number(),
  evalBefore: z.string().max(10),
  evalAfter: z.string().max(10),
  reply: z.string().max(20).nullable(),
});

export const explainRequestSchema = z.object({
  playerColor: z.enum(['w', 'b']),
  playerRating: z.number().int().min(100).max(3500),
  botName: z.string().max(40),
  result: z.string().max(80),
  opening: z.string().max(200).nullable(),
  /** Moves in French notation, numbered. */
  moves: z.string().max(4000),
  toExplain: z.array(explainMoveSchema).max(60),
});
export type ExplainRequest = z.infer<typeof explainRequestSchema>;

/** Output the LLM must produce for a review. */
export const explainOutputSchema = z.object({
  summary: z
    .string()
    .describe('Résumé de la partie en 3 à 5 phrases, en français, au joueur (« tu »)'),
  moves: z
    .array(
      z.object({
        ply: z.number().int().describe('Numéro de demi-coup fourni, recopié tel quel'),
        explanation: z
          .string()
          .describe(
            'Deux ou trois phrases : pourquoi le coup est faible, ce que fait le meilleur coup',
          ),
      }),
    )
    .describe('Une explication par coup fourni'),
});
export type ExplainOutput = z.infer<typeof explainOutputSchema>;

export interface ReviewExplanations {
  summary: string;
  /** Explanation by ply. */
  byPly: Record<string, string>;
}

export interface ReviewResponse {
  analysis: ReviewAnalysis | null;
  explanations: ReviewExplanations | null;
  /** Cost of the review's LLM calls (0 once cached). */
  costEur: number;
}
