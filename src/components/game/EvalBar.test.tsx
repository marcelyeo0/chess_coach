// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EvalBar } from './EvalBar';

describe('EvalBar', () => {
  it('describes the evaluation for screen readers', () => {
    render(<EvalBar score={{ kind: 'cp', value: 130 }} orientation="white" />);
    expect(
      screen.getByRole('img', {
        name: 'Barre d’évaluation : avantage de 1,3 pion pour les Blancs',
      }),
    ).toBeInTheDocument();
  });

  it('announces mates and balanced positions', () => {
    const { rerender } = render(
      <EvalBar score={{ kind: 'mate', value: -2 }} orientation="black" />,
    );
    expect(screen.getByRole('img').getAttribute('aria-label')).toBe(
      'Barre d’évaluation : mat en 2 pour les Noirs',
    );
    rerender(<EvalBar score={{ kind: 'cp', value: 5 }} orientation="white" />);
    expect(screen.getByRole('img').getAttribute('aria-label')).toBe(
      'Barre d’évaluation : position équilibrée',
    );
  });

  it('fills the white part with White winning chances', () => {
    const { container } = render(<EvalBar score={{ kind: 'cp', value: 0 }} orientation="white" />);
    expect((container.querySelector('.eval-bar__white') as HTMLElement).style.height).toBe('50%');
  });
});
