import { positionKey } from './positionKey';

export interface OpeningData {
  /** [eco, name] pairs. */
  names: Array<[string, string]>;
  /** Position key → index in `names`, or -1 for a book position without its own name. */
  positions: Record<string, number>;
}

export interface Opening {
  eco: string;
  name: string;
}

export interface OpeningBook {
  /** Name of the opening that ends exactly at this position. */
  lookup: (fen: string) => Opening | null;
  /** True when the position appears in a book line. */
  isBook: (fen: string) => boolean;
  /** Deepest named opening along a sequence of positions (after each move). */
  current: (fens: readonly string[]) => Opening | null;
}

export function createBook(data: OpeningData): OpeningBook {
  const lookup = (fen: string): Opening | null => {
    const index = data.positions[positionKey(fen)];
    if (index === undefined || index < 0) return null;
    const entry = data.names[index];
    return entry ? { eco: entry[0], name: entry[1] } : null;
  };
  return {
    lookup,
    isBook: (fen) => positionKey(fen) in data.positions,
    current: (fens) => {
      for (let i = fens.length - 1; i >= 0; i--) {
        const fen = fens[i];
        const found = fen ? lookup(fen) : null;
        if (found) return found;
      }
      return null;
    },
  };
}

/**
 * Number of plies, from the start, that stay in the book: a move is "theory"
 * while every position up to it is a book position.
 */
export function bookDepth(book: OpeningBook, fensAfterEachMove: readonly string[]): number {
  let depth = 0;
  for (const fen of fensAfterEachMove) {
    if (!book.isBook(fen)) break;
    depth++;
  }
  return depth;
}

let cached: Promise<OpeningBook> | null = null;

/** Loads the Lichess ECO dataset (CC0) shipped in public/data. */
export function loadOpeningBook(): Promise<OpeningBook> {
  cached ??= fetch('/data/openings.json')
    .then((res) => {
      if (!res.ok) throw new Error(`openings.json: ${res.status}`);
      return res.json() as Promise<OpeningData>;
    })
    .then(createBook)
    .catch((error: unknown) => {
      cached = null;
      throw error;
    });
  return cached;
}
