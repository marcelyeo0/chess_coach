import { describe, expect, it } from 'vitest';
import { formatDuration } from './duration';

describe('formatDuration', () => {
  it('formats seconds, minutes and hours', () => {
    expect(formatDuration(12_400)).toBe('12 s');
    expect(formatDuration(161_000)).toBe('2 min 41');
    expect(formatDuration(3_900_000)).toBe('1 h 05');
    expect(formatDuration(-5)).toBe('0 s');
  });
});
