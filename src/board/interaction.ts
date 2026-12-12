import type { PieceCode } from './geometry';

export type PromotionPiece = 'q' | 'r' | 'b' | 'n';

export const PROMOTION_PIECES: Array<{ piece: PromotionPiece; label: string }> = [
  { piece: 'q', label: 'Dame' },
  { piece: 'r', label: 'Tour' },
  { piece: 'b', label: 'Fou' },
  { piece: 'n', label: 'Cavalier' },
];

/** True when moving this piece to `to` is a pawn reaching the last rank. */
export function needsPromotion(piece: PieceCode | undefined, to: string): boolean {
  if (!piece || piece[1] !== 'P') return false;
  return (piece[0] === 'w' && to[1] === '8') || (piece[0] === 'b' && to[1] === '1');
}

export type ClickResult =
  | { type: 'select'; square: string }
  | { type: 'deselect' }
  | { type: 'move'; from: string; to: string };

/** Click-click logic: what a click on `square` does given the current selection. */
export function resolveClick(
  selected: string | null,
  square: string,
  dests: ReadonlyMap<string, readonly string[]>,
): ClickResult {
  if (selected && selected !== square && dests.get(selected)?.includes(square)) {
    return { type: 'move', from: selected, to: square };
  }
  if (selected === square) return { type: 'deselect' };
  if ((dests.get(square)?.length ?? 0) > 0) return { type: 'select', square };
  return { type: 'deselect' };
}
