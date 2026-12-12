import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import { bookDepth, createBook, type OpeningData } from './book';
import { positionKey } from './positionKey';

function fensAfter(...sans: string[]): string[] {
  const chess = new Chess();
  return sans.map((san) => {
    chess.move(san);
    return chess.fen();
  });
}

const [e4, e5, nf3, nc6, bc4] = fensAfter('e4', 'e5', 'Nf3', 'Nc6', 'Bc4');
const data: OpeningData = {
  names: [
    ['C20', "King's Pawn Game"],
    ['C50', 'Italian Game'],
  ],
  positions: {
    [positionKey(e4!)]: -1,
    [positionKey(e5!)]: 0,
    [positionKey(nf3!)]: -1,
    [positionKey(nc6!)]: -1,
    [positionKey(bc4!)]: 1,
  },
};

describe('opening book', () => {
  const book = createBook(data);

  it('names positions that end a book line', () => {
    expect(book.lookup(bc4!)).toEqual({ eco: 'C50', name: 'Italian Game' });
    expect(book.lookup(nf3!)).toBeNull();
  });

  it('ignores move counters when matching positions', () => {
    const shifted = e5!.replace(/ \d+ \d+$/, ' 7 30');
    expect(book.lookup(shifted)?.eco).toBe('C20');
  });

  it('keeps the deepest name along the game', () => {
    expect(book.current([e4!, e5!, nf3!])).toEqual({ eco: 'C20', name: "King's Pawn Game" });
    expect(book.current([e4!, e5!, nf3!, nc6!, bc4!])?.name).toBe('Italian Game');
    expect(book.current([])).toBeNull();
  });

  it('counts how long a game stays in the book', () => {
    const out = fensAfter('e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nd4');
    expect(bookDepth(book, out)).toBe(5);
    expect(bookDepth(book, fensAfter('a3'))).toBe(0);
  });
});
