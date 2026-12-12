import { describe, expect, it } from 'vitest';
import {
  formatScore,
  goCommand,
  parseBestMove,
  parseInfo,
  parseOption,
  positionCommand,
  toWhitePov,
} from './uci';

describe('parseInfo', () => {
  it('parses a multipv line with a centipawn score', () => {
    const line =
      'info depth 18 seldepth 24 multipv 2 score cp 31 nodes 123456 nps 800000 hashfull 120 tbhits 0 time 154 pv f1c4 f8c5 c2c3 g8f6 d2d4';
    expect(parseInfo(line)).toEqual({
      depth: 18,
      multipv: 2,
      score: { kind: 'cp', value: 31 },
      pv: ['f1c4', 'f8c5', 'c2c3', 'g8f6', 'd2d4'],
      nodes: 123456,
      nps: 800000,
    });
  });

  it('parses mate scores and bounds', () => {
    const info = parseInfo('info depth 10 score mate -3 lowerbound pv e1e2');
    expect(info?.score).toEqual({ kind: 'mate', value: -3 });
    expect(info?.bound).toBe('lower');
    expect(info?.multipv).toBe(1);
  });

  it('ignores lines without a scored pv', () => {
    expect(parseInfo('info string NNUE evaluation using nn-xxx')).toBeNull();
    expect(parseInfo('info depth 5 currmove e2e4 currmovenumber 1')).toBeNull();
    expect(parseInfo('readyok')).toBeNull();
  });
});

describe('parseBestMove', () => {
  it('reads the best move and ponder move', () => {
    expect(parseBestMove('bestmove e2e4 ponder e7e5')).toEqual({ best: 'e2e4', ponder: 'e7e5' });
    expect(parseBestMove('bestmove e7e8q')).toEqual({ best: 'e7e8q' });
  });

  it('handles positions without legal moves', () => {
    expect(parseBestMove('bestmove (none)')).toEqual({ best: null });
  });

  it('ignores other lines', () => {
    expect(parseBestMove('info depth 1')).toBeNull();
  });
});

describe('parseOption', () => {
  it('reads spin options with limits', () => {
    expect(parseOption('option name UCI_Elo type spin default 1320 min 1320 max 3190')).toEqual({
      name: 'UCI_Elo',
      type: 'spin',
      default: '1320',
      min: 1320,
      max: 3190,
    });
  });

  it('reads multi-word names', () => {
    expect(parseOption('option name Skill Level type spin default 20 min 0 max 20')?.name).toBe(
      'Skill Level',
    );
  });
});

describe('scores and commands', () => {
  it('converts scores to White point of view', () => {
    expect(toWhitePov({ kind: 'cp', value: 40 }, 'b')).toEqual({ kind: 'cp', value: -40 });
    expect(toWhitePov({ kind: 'mate', value: 2 }, 'w')).toEqual({ kind: 'mate', value: 2 });
  });

  it('formats scores', () => {
    expect(formatScore({ kind: 'cp', value: 31 })).toBe('+0.3');
    expect(formatScore({ kind: 'cp', value: -125 })).toBe('-1.3');
    expect(formatScore({ kind: 'mate', value: 3 })).toBe('M3');
    expect(formatScore({ kind: 'mate', value: -2 })).toBe('-M2');
  });

  it('builds position and go commands', () => {
    expect(positionCommand('8/8/8/8/8/8/8/K6k w - - 0 1', ['a1b1'])).toBe(
      'position fen 8/8/8/8/8/8/8/K6k w - - 0 1 moves a1b1',
    );
    expect(goCommand({ depth: 14 })).toBe('go depth 14');
    expect(goCommand({ movetime: 200 })).toBe('go movetime 200');
    expect(goCommand({})).toBe('go depth 12');
  });
});
