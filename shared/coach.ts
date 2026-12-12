import { z } from 'zod';

/** One Stockfish line sent to the coach (the LLM explains it, never changes it). */
export const coachLineSchema = z.object({
  /** Moves in English SAN, from the current position. */
  san: z.array(z.string().min(1).max(10)).min(1).max(8),
  /** Evaluation for White, formatted ("+0.3", "M2"). */
  eval: z.string().max(10),
});

export const coachRequestSchema = z.object({
  gameId: z.string().min(1).max(64),
  fen: z.string().min(10).max(100),
  /** Side the player plays. */
  playerColor: z.enum(['w', 'b']),
  playerRating: z.number().int().min(100).max(3500),
  opening: z.string().max(200).nullable(),
  lines: z.array(coachLineSchema).min(1).max(3),
});
export type CoachRequest = z.infer<typeof coachRequestSchema>;

/** Output the LLM must produce, validated before use. */
export const coachOutputSchema = z.object({
  scenarios: z
    .array(
      z.object({
        name: z.string().describe('Nom court du plan, en français (3 à 6 mots)'),
        tag: z.string().describe('Étiquette très courte : « attaque sur f7 », « centre ouvert »…'),
        steps: z.array(
          z.object({
            san: z.string().describe('Coup de la ligne, recopié tel quel'),
            note: z
              .string()
              .describe('Une ou deux phrases en français : pourquoi ce coup, quelle menace'),
          }),
        ),
        risk: z
          .string()
          .describe('Piège ou menace adverse à surveiller dans cette ligne, une ou deux phrases'),
      }),
    )
    .describe('Un scénario par ligne fournie, dans le même ordre'),
});
export type CoachOutput = z.infer<typeof coachOutputSchema>;

/** Explanation of one line as returned to the browser (aligned with the request lines). */
export interface CoachExplanation {
  name: string;
  tag: string;
  risk: string;
  /** One note per move of the line ('' when the LLM gave none). */
  notes: string[];
}

export interface CoachResponse {
  /** null when the LLM output was invalid twice: show the lines without explanations. */
  explanations: CoachExplanation[] | null;
  cached: boolean;
  costEur: number;
}
