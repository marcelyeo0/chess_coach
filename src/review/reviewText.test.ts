import { describe, expect, it } from 'vitest';
import type { ReviewMove } from '../../shared/review';
import type { GameRecord } from '../game/record';
import { buildExplainRequest, fallbackExplanation, resultLine } from './reviewText';

const record: GameRecord = {
  id: 'g',
  mode: 'test',
  botId: 'fou',
  playerColor: 'w',
  cadence: null,
  createdAt: '2026-12-12',
  pgn: '',
  result: '0-1',
  endReason: 'checkmate',
  endedAt: '2026-12-12',
};

const move = (ply: number, san: string, cls: ReviewMove['cls'], loss = 0): ReviewMove => ({
  ply,
  san,
  uci: 'a1a1',
  mover: ply % 2 === 0 ? 'w' : 'b',
  best: 'f3d4',
  bestSan: 'Nxd4',
  cls,
  loss,
  evalBefore: { kind: 'cp', value: 20 },
  evalAfter: { kind: 'cp', value: -80 },
});

describe('review texts', () => {
  it('describes the result like the mockup', () => {
    expect(resultLine(record, 14)).toBe(
      'Défaite · échec et mat au 7e coup · mode test, sans chrono',
    );
    expect(resultLine({ ...record, result: null, mode: 'coach', cadence: '10' }, 3)).toBe(
      'Partie non terminée · partie coachée, rapide 10 min',
    );
  });

  it('gives a local explanation per category', () => {
    expect(fallbackExplanation(move(0, 'e4', 'book'))).toContain('théorique');
    expect(fallbackExplanation(move(6, 'Nxe5', 'mistake', 14.2))).toBe(
      'Erreur : tu perds environ 14 % de chances de gain.',
    );
  });

  it('sends only the player’s weak moves to the LLM', () => {
    const moves = [
      move(0, 'e4', 'book'),
      move(1, 'e5', 'book'),
      move(2, 'Nxe5', 'mistake', 14.24),
      move(3, 'Qg5', 'blunder', 30),
    ];
    const request = buildExplainRequest(record, moves, { playerRating: 1240.4, opening: null });
    expect(request.toExplain).toEqual([
      {
        ply: 2,
        played: '2. Cxe5',
        best: '2. Cxd4',
        category: 'Erreur',
        lossPercent: 14.2,
        evalBefore: '+0.2',
        evalAfter: '-0.8',
        reply: '2… Dg5',
      },
    ]);
    expect(request.moves).toBe('1. e4 e5 2. Cxe5 Dg5');
    expect(request.playerRating).toBe(1240);
  });
});
