import { ARROW_COLORS, ARROW_OPACITY, NEXT_STEP_OPACITY, type BoardArrow } from '../board/arrows';
import type { Color } from '../chess/game';
import type { ScenarioLine } from './lines';

export interface ScenarioPreview {
  fen: string;
  lastMove: { from: string; to: string } | null;
  arrows: BoardArrow[];
}

/**
 * What the board shows at step `step` of a scenario: the position before that move,
 * the move as an arrow, and the next move as a pale arrow.
 */
export function scenarioPreview(
  line: ScenarioLine,
  step: number,
  playerColor: Color,
): ScenarioPreview | null {
  const current = line.steps[step];
  if (!current) return null;
  const color = (mover: Color) => (mover === playerColor ? ARROW_COLORS.me : ARROW_COLORS.op);
  const arrows: BoardArrow[] = [
    { from: current.from, to: current.to, color: color(current.mover), opacity: ARROW_OPACITY },
  ];
  const next = line.steps[step + 1];
  if (next) {
    arrows.push({
      from: next.from,
      to: next.to,
      color: color(next.mover),
      opacity: NEXT_STEP_OPACITY,
    });
  }
  const previous = line.steps[step - 1];
  return {
    fen: current.fenBefore,
    lastMove: previous ? { from: previous.from, to: previous.to } : null,
    arrows,
  };
}
