// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { UsageResponse } from '../api/client';
import { UsageCard } from './UsageCard';

const totals = (costEur: number, calls: number) => ({
  costEur,
  costUsd: costEur,
  calls,
  inputTokens: 30_000,
  outputTokens: 8_000,
});

const usage: UsageResponse = {
  model: 'claude-haiku-5-5',
  budgetEur: 5,
  month: totals(1.84, 40),
  game: totals(0.06, 14),
  review: totals(0, 0),
  perCoachCallEur: 0.004,
  estimateSource: 'history',
};

describe('UsageCard', () => {
  it('shows the server amounts and the budget ring', () => {
    render(<UsageCard usage={usage} error={null} frequency="every" onFrequency={vi.fn()} />);
    expect(screen.getByRole('img', { name: 'Budget mensuel utilisé : 37 %' })).toBeInTheDocument();
    expect(screen.getByText('Cette partie : 0,06 € · 14 appels · 38 k jetons')).toBeInTheDocument();
    expect(screen.getByText('≈ 0,004 € / coup')).toBeInTheDocument();
    expect(
      screen.getByText('Estimation pour une partie de 40 coups : ≈ 0,16 €'),
    ).toBeInTheDocument();
  });

  it('switches the analysis frequency', () => {
    const onFrequency = vi.fn();
    render(<UsageCard usage={usage} error={null} frequency="every" onFrequency={onFrequency} />);
    expect(screen.getByRole('button', { name: 'À chaque coup' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Sur demande' }));
    expect(onFrequency).toHaveBeenCalledWith('demand');
  });

  it('reports an unreachable server', () => {
    render(
      <UsageCard
        usage={null}
        error="Serveur indisponible"
        frequency="demand"
        onFrequency={vi.fn()}
      />,
    );
    expect(screen.getByText('Serveur indisponible')).toBeInTheDocument();
  });
});
