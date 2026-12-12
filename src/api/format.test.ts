import { describe, expect, it } from 'vitest';
import { formatEur, formatTokens } from './format';

describe('format', () => {
  it('formats euros in French', () => {
    expect(formatEur(1.84)).toBe('1,84 €');
    expect(formatEur(0)).toBe('0,00 €');
    expect(formatEur(0.0042)).toBe('0,004 €');
  });

  it('formats token counts', () => {
    expect(formatTokens(950)).toBe('950');
    expect(formatTokens(12_400)).toBe('12,4 k');
  });
});
