import { describe, expect, it } from 'vitest';
import { ARROW_COLORS } from '../board/arrows';
import { buildScenarioLines } from './lines';
import { scenarioPreview } from './preview';

const FEN = 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3';
const [line] = buildScenarioLines(FEN, [
  {
    multipv: 1,
    depth: 18,
    score: { kind: 'cp', value: 30 },
    scoreWhite: { kind: 'cp', value: 30 },
    pv: ['f1c4', 'f8c5', 'c2c3'],
  },
]);

describe('scenarioPreview', () => {
  it('shows the real position with my move and the pale reply at step 0', () => {
    const preview = scenarioPreview(line!, 0, 'w')!;
    expect(preview.fen).toBe(FEN);
    expect(preview.lastMove).toBeNull();
    expect(preview.arrows).toEqual([
      { from: 'f1', to: 'c4', color: ARROW_COLORS.me, opacity: 0.9 },
      { from: 'f8', to: 'c5', color: ARROW_COLORS.op, opacity: 0.38 },
    ]);
  });

  it('plays the previous steps and has no pale arrow on the last step', () => {
    const preview = scenarioPreview(line!, 2, 'w')!;
    expect(preview.fen).toBe(line!.steps[1]!.fenAfter);
    expect(preview.lastMove).toEqual({ from: 'f8', to: 'c5' });
    expect(preview.arrows).toHaveLength(1);
  });

  it('colours by side for a player with Black', () => {
    expect(scenarioPreview(line!, 0, 'b')!.arrows[0]!.color).toBe(ARROW_COLORS.op);
    expect(scenarioPreview(line!, 9, 'w')).toBeNull();
  });
});
