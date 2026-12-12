import { Chess, type Move, type Square } from 'chess.js';
import type { PromotionPiece } from '../board/interaction';

export type Color = 'w' | 'b';
export type GameResult = '1-0' | '0-1' | '1/2-1/2';
export type EndReason =
  | 'checkmate'
  | 'stalemate'
  | 'insufficient'
  | 'threefold'
  | 'fifty'
  | 'timeout'
  | 'resign'
  | 'agreement';

export interface GameStatus {
  over: boolean;
  result: GameResult | null;
  reason: EndReason | null;
}

export const START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

export const END_REASON_LABELS: Record<EndReason, string> = {
  checkmate: 'échec et mat',
  stalemate: 'pat',
  insufficient: 'matériel insuffisant',
  threefold: 'triple répétition',
  fifty: 'règle des 50 coups',
  timeout: 'temps écoulé',
  resign: 'abandon',
  agreement: 'nulle par accord',
};

export function winnerResult(winner: Color): GameResult {
  return winner === 'w' ? '1-0' : '0-1';
}

/** Rules-based end of game (does not know about clocks, resignation or draw offers). */
export function gameStatus(chess: Chess): GameStatus {
  if (chess.isCheckmate()) {
    return {
      over: true,
      result: winnerResult(chess.turn() === 'w' ? 'b' : 'w'),
      reason: 'checkmate',
    };
  }
  if (chess.isStalemate()) return { over: true, result: '1/2-1/2', reason: 'stalemate' };
  if (chess.isInsufficientMaterial())
    return { over: true, result: '1/2-1/2', reason: 'insufficient' };
  if (chess.isThreefoldRepetition()) return { over: true, result: '1/2-1/2', reason: 'threefold' };
  if (chess.isDrawByFiftyMoves()) return { over: true, result: '1/2-1/2', reason: 'fifty' };
  return { over: false, result: null, reason: null };
}

/** Legal destinations per origin square for the side to move. */
export function legalDests(chess: Chess): Map<string, string[]> {
  const dests = new Map<string, string[]>();
  for (const move of chess.moves({ verbose: true })) {
    const list = dests.get(move.from) ?? [];
    if (!list.includes(move.to)) list.push(move.to);
    dests.set(move.from, list);
  }
  return dests;
}

/** Plays a move and returns it, or null if it is illegal (never throws). */
export function applyMove(
  chess: Chess,
  from: string,
  to: string,
  promotion?: PromotionPiece,
): Move | null {
  try {
    return chess.move({ from, to, promotion: promotion ?? 'q' });
  } catch {
    return null;
  }
}

/** Plays a UCI move such as "e7e8q". */
export function applyUci(chess: Chess, uci: string): Move | null {
  const promo = uci[4] as PromotionPiece | undefined;
  return applyMove(chess, uci.slice(0, 2), uci.slice(2, 4), promo);
}

export function moveToUci(move: Pick<Move, 'from' | 'to' | 'promotion'>): string {
  return `${move.from}${move.to}${move.promotion ?? ''}`;
}

/** Converts a UCI line from a position into SAN moves, stopping at the first illegal move. */
export function uciLineToSan(fen: string, uciMoves: readonly string[]): string[] {
  const chess = new Chess(fen);
  const out: string[] = [];
  for (const uci of uciMoves) {
    const move = applyUci(chess, uci);
    if (!move) break;
    out.push(move.san);
  }
  return out;
}

/** Square of the king of the side to move when it is in check. */
export function checkSquare(chess: Chess): string | null {
  if (!chess.inCheck()) return null;
  const turn = chess.turn();
  for (const row of chess.board()) {
    for (const piece of row) {
      if (piece && piece.type === 'k' && piece.color === turn) return piece.square;
    }
  }
  return null;
}

const FRENCH_PIECES: Record<string, string> = { K: 'R', Q: 'D', R: 'T', B: 'F', N: 'C' };

/** English SAN to French figurine-free notation (Nf3 → Cf3, exd8=Q → exd8=D). */
export function toFrenchSan(san: string): string {
  return san.replace(/[KQRBN]/g, (letter) => FRENCH_PIECES[letter] ?? letter);
}

/** "3. Fc4" for White, "3… Cd4" for Black, from a 0-based ply index. */
export function numberedSan(ply: number, san: string): string {
  const moveNumber = Math.floor(ply / 2) + 1;
  return `${moveNumber}${ply % 2 === 0 ? '.' : '…'} ${toFrenchSan(san)}`;
}

export interface MoveRow {
  number: number;
  white?: string;
  black?: string;
}

/** Groups a SAN list into numbered rows for a move list. */
export function moveRows(sans: readonly string[], startsWithBlack = false): MoveRow[] {
  const rows: MoveRow[] = [];
  const list = startsWithBlack ? [undefined, ...sans] : [...sans];
  for (let i = 0; i < list.length; i += 2) {
    rows.push({ number: i / 2 + 1, white: list[i], black: list[i + 1] });
  }
  return rows;
}

export function isSquareName(value: string): value is Square {
  return /^[a-h][1-8]$/.test(value);
}

/** Positions of a game: before the first move, then after each move. */
export function gameFens(
  history: ReadonlyArray<Pick<Move, 'before' | 'after'>>,
  currentFen: string,
): string[] {
  const first = history[0];
  if (!first) return [currentFen];
  return [first.before, ...history.map((m) => m.after)];
}
