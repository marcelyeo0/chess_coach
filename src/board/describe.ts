import type { PieceCode } from './geometry';

const NAMES: Record<string, string> = {
  K: 'roi',
  Q: 'dame',
  R: 'tour',
  B: 'fou',
  N: 'cavalier',
  P: 'pion',
};

const ORDER = 'KQRBNP';

export function pieceName(code: PieceCode): string {
  const role = code[1] ?? '';
  const feminine = role === 'Q' || role === 'R';
  const color = code[0] === 'w' ? 'blanc' : 'noir';
  return `${NAMES[role] ?? ''} ${feminine ? color + (color === 'blanc' ? 'he' : 'e') : color}`;
}

/** Text description of a position for screen readers, e.g. "Blancs : roi e1, dame d1. Noirs : …". */
export function describePosition(pieces: Map<string, PieceCode>): string {
  const sides: Array<['w' | 'b', string]> = [
    ['w', 'Blancs'],
    ['b', 'Noirs'],
  ];
  return sides
    .map(([color, label]) => {
      const list = [...pieces.entries()]
        .filter(([, code]) => code[0] === color)
        .sort(
          ([sa, a], [sb, b]) =>
            ORDER.indexOf(a[1] ?? '') - ORDER.indexOf(b[1] ?? '') || sa.localeCompare(sb),
        )
        .map(([square, code]) => `${NAMES[code[1] ?? '']} ${square}`);
      return `${label} : ${list.length ? list.join(', ') : 'aucune pièce'}.`;
    })
    .join(' ');
}
