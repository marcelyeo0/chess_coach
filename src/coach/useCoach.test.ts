import { describe, expect, it } from 'vitest';
import type { ScenarioLine } from './lines';
import { mergeScenarios } from './useCoach';

const line = (index: number, opening: ScenarioLine['opening'] = null): ScenarioLine => ({
  index,
  steps: [
    {
      uci: 'f1c4',
      san: 'Bc4',
      label: '3. Fc4',
      from: 'f1',
      to: 'c4',
      mover: 'w',
      fenBefore: 'a',
      fenAfter: 'b',
    },
  ],
  score: { kind: 'cp', value: 30 },
  evalText: '+0.3',
  opening,
});

describe('mergeScenarios', () => {
  it('prefers the ECO opening name, then the LLM plan name', () => {
    const merged = mergeScenarios(
      [line(0, { eco: 'C50', name: 'Italian Game' }), line(1), line(2)],
      [
        { name: 'Plan A', tag: 'f7', risk: 'Cd4', notes: ['Le fou vise f7.'] },
        { name: 'Plan B', tag: '', risk: '', notes: [] },
      ],
    );
    expect(merged.map((s) => s.name)).toEqual(['Partie italienne', 'Plan B', 'Scénario 3']);
    expect(merged[0]).toMatchObject({
      eco: 'C50',
      tag: 'f7',
      risk: 'Cd4',
      notes: ['Le fou vise f7.'],
    });
    expect(merged[2]!.notes).toEqual(['']);
  });

  it('shows the lines without explanations', () => {
    expect(mergeScenarios([line(0)], null)[0]).toMatchObject({ name: 'Scénario 1', notes: [''] });
  });
});
