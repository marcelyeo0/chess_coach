/** Board geometry helpers, independent from any chess library. */

export type Orientation = 'white' | 'black';
export type PieceCode = `${'w' | 'b'}${'K' | 'Q' | 'R' | 'B' | 'N' | 'P'}`;

export const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;

/** Size of one square in the SVG overlay coordinate system (board = 800 x 800). */
export const SQUARE_UNITS = 100;

export interface GridPos {
  /** 0 = left column as displayed. */
  col: number;
  /** 0 = top row as displayed. */
  row: number;
}

export function isSquare(value: string): boolean {
  return /^[a-h][1-8]$/.test(value);
}

function fileIndex(square: string): number {
  return square.charCodeAt(0) - 97;
}

function rankNumber(square: string): number {
  return Number(square[1]);
}

export function squareToGrid(square: string, orientation: Orientation): GridPos {
  const f = fileIndex(square);
  const r = rankNumber(square);
  return orientation === 'white' ? { col: f, row: 8 - r } : { col: 7 - f, row: r - 1 };
}

export function gridToSquare({ col, row }: GridPos, orientation: Orientation): string {
  const f = orientation === 'white' ? col : 7 - col;
  const r = orientation === 'white' ? 8 - row : row + 1;
  return `${FILES[f]}${r}`;
}

/** Converts a point relative to the board's top-left corner into a square, or null if outside. */
export function pointToSquare(
  x: number,
  y: number,
  boardSize: number,
  orientation: Orientation,
): string | null {
  if (x < 0 || y < 0 || x >= boardSize || y >= boardSize) return null;
  const cell = boardSize / 8;
  return gridToSquare({ col: Math.floor(x / cell), row: Math.floor(y / cell) }, orientation);
}

export function isLightSquare(square: string): boolean {
  // a1 is dark, h1 is light.
  return (fileIndex(square) + rankNumber(square)) % 2 === 0;
}

/** Squares in display order (top-left to bottom-right). */
export function displayedSquares(orientation: Orientation): string[] {
  const out: string[] = [];
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) out.push(gridToSquare({ col, row }, orientation));
  }
  return out;
}

/** Reads the piece placement field of a FEN. */
export function parseFenPieces(fen: string): Map<string, PieceCode> {
  const placement = fen.split(' ')[0] ?? '';
  const rows = placement.split('/');
  if (rows.length !== 8) throw new Error(`FEN invalide : ${fen}`);
  const pieces = new Map<string, PieceCode>();
  rows.forEach((rowText, i) => {
    const rank = 8 - i;
    let file = 0;
    for (const ch of rowText) {
      if (/[1-8]/.test(ch)) {
        file += Number(ch);
        continue;
      }
      const upper = ch.toUpperCase();
      if (!'KQRBNP'.includes(upper)) throw new Error(`Pièce inconnue « ${ch} » dans la FEN`);
      const color = ch === upper ? 'w' : 'b';
      pieces.set(`${FILES[file]}${rank}`, `${color}${upper}` as PieceCode);
      file++;
    }
  });
  return pieces;
}

export interface ArrowLine {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

/**
 * Arrow segment between two square centres in the 800-unit overlay.
 * The start is pushed off the centre and the end stops short so the
 * triangular head lands inside the target square (same proportions as the mockup).
 */
export function arrowLine(from: string, to: string, orientation: Orientation): ArrowLine {
  const a = squareToGrid(from, orientation);
  const b = squareToGrid(to, orientation);
  const half = SQUARE_UNITS / 2;
  const x1 = a.col * SQUARE_UNITS + half;
  const y1 = a.row * SQUARE_UNITS + half;
  const x2 = b.col * SQUARE_UNITS + half;
  const y2 = b.row * SQUARE_UNITS + half;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const startGap = SQUARE_UNITS * 0.14;
  const headRoom = SQUARE_UNITS * 0.43;
  return {
    x1: x1 + ux * startGap,
    y1: y1 + uy * startGap,
    x2: x2 - ux * headRoom,
    y2: y2 - uy * headRoom,
  };
}
