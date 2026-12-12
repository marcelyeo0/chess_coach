/** Position identity for the opening book: piece placement, side to move, castling, en passant. */
export function positionKey(fen: string): string {
  return fen.split(' ').slice(0, 4).join(' ');
}
