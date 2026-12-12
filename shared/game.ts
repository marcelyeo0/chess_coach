import { z } from 'zod';

/** A game as exchanged between the browser and the server. */
export const gameRecordSchema = z.object({
  id: z.string().min(1).max(64),
  mode: z.enum(['coach', 'test']),
  botId: z.enum(['pion', 'cavalier', 'fou', 'tour', 'roi']),
  playerColor: z.enum(['w', 'b']),
  cadence: z.enum(['1', '3', '5', '10', '15+10', '30']).nullable(),
  createdAt: z.string(),
  pgn: z.string().max(100_000),
  result: z.enum(['1-0', '0-1', '1/2-1/2']).nullable(),
  endReason: z
    .enum([
      'checkmate',
      'stalemate',
      'insufficient',
      'threefold',
      'fifty',
      'timeout',
      'resign',
      'agreement',
    ])
    .nullable(),
  endedAt: z.string().nullable(),
});
export type GameRecordDto = z.infer<typeof gameRecordSchema>;
