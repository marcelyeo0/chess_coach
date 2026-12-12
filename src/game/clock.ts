import type { Color, GameResult } from '../chess/game';

/** Pure chess clock: every function returns a new state. Times in ms. */
export interface ClockState {
  remaining: Record<Color, number>;
  running: Color | null;
  /** Timestamp of the last update of the running side. */
  since: number | null;
  incrementMs: number;
  flagged: Color | null;
}

export function createClock(baseMs: number, incrementMs = 0): ClockState {
  return {
    remaining: { w: baseMs, b: baseMs },
    running: null,
    since: null,
    incrementMs,
    flagged: null,
  };
}

/** Brings the running side's remaining time up to `now` and detects a flag fall. */
export function tickClock(state: ClockState, now: number): ClockState {
  if (!state.running || state.since === null || state.flagged) return state;
  const left = state.remaining[state.running] - (now - state.since);
  const remaining = { ...state.remaining, [state.running]: Math.max(0, left) };
  if (left <= 0) {
    return { ...state, remaining, running: null, since: null, flagged: state.running };
  }
  return { ...state, remaining, since: now };
}

export function startClock(state: ClockState, color: Color, now: number): ClockState {
  if (state.flagged) return state;
  return { ...tickClock(state, now), running: color, since: now };
}

/** The side that just moved presses its clock: it gets the increment, the other side runs. */
export function pressClock(state: ClockState, mover: Color, now: number): ClockState {
  const ticked = tickClock(state, now);
  if (ticked.flagged) return ticked;
  const other: Color = mover === 'w' ? 'b' : 'w';
  return {
    ...ticked,
    remaining: { ...ticked.remaining, [mover]: ticked.remaining[mover] + ticked.incrementMs },
    running: other,
    since: now,
  };
}

export function stopClock(state: ClockState, now: number): ClockState {
  return { ...tickClock(state, now), running: null, since: null };
}

/** Remaining time for display, without mutating the state. */
export function remainingAt(state: ClockState, color: Color, now: number): number {
  if (state.running !== color || state.since === null) return state.remaining[color];
  return Math.max(0, state.remaining[color] - (now - state.since));
}

/** "9:42", "1:05:00", or "0:08.3" under 20 seconds. */
export function formatClock(ms: number): string {
  const clamped = Math.max(0, ms);
  if (clamped < 20_000) {
    const tenths = Math.floor(clamped / 100);
    return `0:${String(Math.floor(tenths / 10)).padStart(2, '0')}.${tenths % 10}`;
  }
  const totalSeconds = Math.floor(clamped / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = String(totalSeconds % 60).padStart(2, '0');
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, '0')}:${seconds}`
    : `${minutes}:${seconds}`;
}

/**
 * Result when `flagged` runs out of time: a loss, unless the opponent has only
 * a bare king or a king and a single minor piece (cannot mate), which is a draw.
 */
export function timeoutResult(fen: string, flagged: Color): GameResult {
  const placement = fen.split(' ')[0] ?? '';
  const opponentPieces = [...placement].filter((ch) =>
    flagged === 'w' ? /[pnbrq]/.test(ch) : /[PNBRQ]/.test(ch),
  );
  const cannotMate =
    opponentPieces.length === 0 ||
    (opponentPieces.length === 1 && /[nbNB]/.test(opponentPieces[0] ?? ''));
  if (cannotMate) return '1/2-1/2';
  return flagged === 'w' ? '0-1' : '1-0';
}
