// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CoachPanel } from './CoachPanel';
import { buildScenarioLines } from './lines';
import { mergeScenarios, type CoachState } from './useCoach';

const FEN = 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3';
const lines = buildScenarioLines(FEN, [
  {
    multipv: 1,
    depth: 18,
    score: { kind: 'cp', value: 30 },
    scoreWhite: { kind: 'cp', value: 30 },
    pv: ['f1c4', 'f8c5'],
  },
]);

function coach(overrides: Partial<CoachState> = {}): CoachState {
  return {
    status: 'ready',
    scenarios: mergeScenarios(lines, [
      {
        name: 'Attaque sur f7',
        tag: 'italienne',
        risk: 'Attention à Cd4.',
        notes: ['Le fou vise f7.', 'Symétrie.'],
      },
    ]),
    message: null,
    depth: 18,
    callCount: 1,
    analyse: vi.fn(),
    ...overrides,
  };
}

describe('CoachPanel', () => {
  it('lists scenarios and opens one at step 0', () => {
    const onSelect = vi.fn();
    render(
      <CoachPanel
        coach={coach()}
        playerColor="w"
        moveNumber={3}
        selection={null}
        onSelect={onSelect}
        gameOver={false}
      />,
    );
    expect(screen.getByText('En direct · profondeur 18')).toBeInTheDocument();
    expect(screen.getByText('Attention à Cd4.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Attaque sur f7/ }));
    expect(onSelect).toHaveBeenCalledWith({ scenario: 0, step: 0 });
  });

  it('shows the current step, its note and navigation', () => {
    const onSelect = vi.fn();
    render(
      <CoachPanel
        coach={coach()}
        playerColor="w"
        moveNumber={3}
        selection={{ scenario: 0, step: 1 }}
        onSelect={onSelect}
        gameOver={false}
      />,
    );
    expect(screen.getByText('Réponse probable du bot · étape 2/2')).toBeInTheDocument();
    expect(screen.getByText('Symétrie.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Suivant ›' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: '‹ Précédent' }));
    expect(onSelect).toHaveBeenLastCalledWith({ scenario: 0, step: 0 });
    fireEvent.click(screen.getByRole('button', { name: '3. Fc4' }));
    expect(onSelect).toHaveBeenLastCalledWith({ scenario: 0, step: 0 });
  });

  it('offers the Analyse button on demand', () => {
    const state = coach({ status: 'ready-to-ask' });
    render(
      <CoachPanel
        coach={state}
        playerColor="w"
        moveNumber={3}
        selection={null}
        onSelect={vi.fn()}
        gameOver={false}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Analyser' }));
    expect(state.analyse).toHaveBeenCalled();
  });
});
