import { describe, expect, it } from 'vitest';
import {
  createClock,
  formatClock,
  pressClock,
  remainingAt,
  startClock,
  stopClock,
  tickClock,
  timeoutResult,
} from './clock';

describe('chess clock', () => {
  it('runs only the side to move', () => {
    let clock = startClock(createClock(60_000), 'w', 0);
    clock = tickClock(clock, 5_000);
    expect(clock.remaining).toEqual({ w: 55_000, b: 60_000 });
    expect(remainingAt(clock, 'w', 6_000)).toBe(54_000);
    expect(remainingAt(clock, 'b', 6_000)).toBe(60_000);
  });

  it('switches sides and adds the increment to the mover', () => {
    let clock = startClock(createClock(900_000, 10_000), 'w', 0);
    clock = pressClock(clock, 'w', 4_000);
    expect(clock.running).toBe('b');
    expect(clock.remaining.w).toBe(906_000);
    clock = pressClock(clock, 'b', 7_000);
    expect(clock.remaining.b).toBe(907_000);
    expect(clock.running).toBe('w');
  });

  it('flags the side whose time runs out', () => {
    let clock = startClock(createClock(1_000), 'b', 0);
    clock = tickClock(clock, 1_500);
    expect(clock.flagged).toBe('b');
    expect(clock.remaining.b).toBe(0);
    expect(clock.running).toBeNull();
    // A flagged clock no longer changes.
    expect(pressClock(clock, 'b', 2_000).flagged).toBe('b');
  });

  it('stops without losing elapsed time', () => {
    let clock = startClock(createClock(10_000), 'w', 0);
    clock = stopClock(clock, 3_000);
    expect(clock.remaining.w).toBe(7_000);
    expect(remainingAt(clock, 'w', 9_000)).toBe(7_000);
  });
});

describe('formatClock', () => {
  it('formats minutes, hours and the last seconds', () => {
    expect(formatClock(582_000)).toBe('9:42');
    expect(formatClock(3_600_000)).toBe('1:00:00');
    expect(formatClock(8_349)).toBe('0:08.3');
    expect(formatClock(-5)).toBe('0:00.0');
  });
});

describe('timeoutResult', () => {
  it('gives the win to the opponent', () => {
    expect(timeoutResult('4k3/8/8/8/8/8/4P3/4K2R w K - 0 1', 'b')).toBe('1-0');
    expect(timeoutResult('4k2r/8/8/8/8/8/8/4K3 w - - 0 1', 'w')).toBe('0-1');
  });

  it('is a draw when the opponent cannot mate', () => {
    expect(timeoutResult('4k3/8/8/8/8/8/4P3/4K1N1 w - - 0 1', 'w')).toBe('1/2-1/2');
    expect(timeoutResult('4k3/8/8/8/8/8/8/4KN2 w - - 0 1', 'b')).toBe('1/2-1/2');
  });
});
