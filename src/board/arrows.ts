/** Arrow palette shared by the coach and the review. */
export const ARROW_COLORS = {
  me: '#ffaa00',
  op: '#4f9cff',
  best: '#22c3e6',
  err: '#ff8a1f',
  gaf: '#e0453a',
} as const;

export type ArrowKind = keyof typeof ARROW_COLORS;

export interface BoardArrow {
  from: string;
  to: string;
  /** Any CSS colour; use ARROW_COLORS for the standard kinds. */
  color: string;
  /** Default 0.9; the next step of a scenario uses 0.38. */
  opacity?: number;
}

export const ARROW_OPACITY = 0.9;
export const NEXT_STEP_OPACITY = 0.38;
/** Arrow width in board units (board = 800), i.e. 13 px on a 800 px board. */
export const ARROW_WIDTH = 13;
