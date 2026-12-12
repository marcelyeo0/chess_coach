import { describe, expect, it } from 'vitest';
import { frenchOpeningName } from './french';

describe('frenchOpeningName', () => {
  it('translates the opening family and keeps the variation', () => {
    expect(frenchOpeningName('Italian Game')).toBe('Partie italienne');
    expect(frenchOpeningName('Italian Game: Blackburne-Kostić Gambit')).toBe(
      'Partie italienne : Blackburne-Kostić Gambit',
    );
    expect(frenchOpeningName("Queen's Gambit Declined: Exchange Variation")).toBe(
      'Gambit dame refusé : Exchange Variation',
    );
  });

  it('leaves unknown families unchanged', () => {
    expect(frenchOpeningName('Amar Opening: Paris Gambit')).toBe('Amar Opening: Paris Gambit');
  });
});
