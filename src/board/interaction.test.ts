import { describe, expect, it } from 'vitest';
import { needsPromotion, resolveClick } from './interaction';

const dests = new Map([
  ['e2', ['e3', 'e4']],
  ['g1', ['f3', 'h3']],
]);

describe('resolveClick', () => {
  it('selects a movable piece', () => {
    expect(resolveClick(null, 'e2', dests)).toEqual({ type: 'select', square: 'e2' });
  });

  it('moves to a legal destination', () => {
    expect(resolveClick('e2', 'e4', dests)).toEqual({ type: 'move', from: 'e2', to: 'e4' });
  });

  it('switches selection to another own piece', () => {
    expect(resolveClick('e2', 'g1', dests)).toEqual({ type: 'select', square: 'g1' });
  });

  it('deselects on the same square or an illegal target', () => {
    expect(resolveClick('e2', 'e2', dests)).toEqual({ type: 'deselect' });
    expect(resolveClick('e2', 'e5', dests)).toEqual({ type: 'deselect' });
    expect(resolveClick(null, 'a7', dests)).toEqual({ type: 'deselect' });
  });
});

describe('needsPromotion', () => {
  it('detects pawns reaching the last rank', () => {
    expect(needsPromotion('wP', 'e8')).toBe(true);
    expect(needsPromotion('bP', 'a1')).toBe(true);
    expect(needsPromotion('wP', 'e7')).toBe(false);
    expect(needsPromotion('wQ', 'e8')).toBe(false);
    expect(needsPromotion(undefined, 'e8')).toBe(false);
  });
});
