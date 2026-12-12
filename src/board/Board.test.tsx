// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Board } from './Board';

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

describe('Board', () => {
  it('renders the 32 pieces of the start position', () => {
    render(<Board fen={START} />);
    expect(screen.getAllByRole('img')).toHaveLength(32);
    expect(screen.getByAltText('roi blanc en e1')).toBeInTheDocument();
  });

  it('shows coordinates on the edge squares', () => {
    const { container } = render(<Board fen={START} />);
    const files = [...container.querySelectorAll('.board__coord--file')].map((n) => n.textContent);
    expect(files).toEqual(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']);
  });

  it('flips coordinates for black', () => {
    const { container } = render(<Board fen={START} orientation="black" />);
    const ranks = [...container.querySelectorAll('.board__coord--rank')].map((n) => n.textContent);
    expect(ranks[0]).toBe('1');
  });

  it('highlights the last move', () => {
    const { container } = render(<Board fen={START} lastMove={{ from: 'e2', to: 'e4' }} />);
    const last = [...container.querySelectorAll('.board__square--last')].map((n) =>
      n.getAttribute('data-square'),
    );
    expect(last.sort()).toEqual(['e2', 'e4']);
  });

  it('draws one line per arrow', () => {
    const { container } = render(
      <Board
        fen={START}
        arrows={[
          { from: 'e2', to: 'e4', color: '#ffaa00' },
          { from: 'e7', to: 'e5', color: '#4f9cff', opacity: 0.38 },
        ]}
      />,
    );
    const lines = container.querySelectorAll('.board__arrows line');
    expect(lines).toHaveLength(2);
    expect(lines[1]?.getAttribute('opacity')).toBe('0.38');
  });

  it('describes the position for screen readers', () => {
    render(<Board fen="4k3/8/8/8/8/8/8/4K3 w - - 0 1" />);
    expect(screen.getByRole('group', { name: 'Échiquier' })).toHaveAccessibleDescription(
      'Blancs : roi e1. Noirs : roi e8.',
    );
  });
});

describe('Board interaction', () => {
  const dests = new Map([
    ['e2', ['e3', 'e4']],
    ['g1', ['f3', 'h3']],
  ]);

  it('exposes squares as buttons and moves with the keyboard (click-click)', async () => {
    const { fireEvent } = await import('@testing-library/react');
    const moves: string[] = [];
    render(<Board fen={START} dests={dests} onMove={(f, t) => moves.push(f + t)} />);
    fireEvent.click(screen.getByRole('button', { name: 'e2, pion blanc' }), { detail: 0 });
    expect(
      screen.getByRole('button', { name: 'e4, case vide, destination possible' }),
    ).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'e4, case vide, destination possible' }), {
      detail: 0,
    });
    expect(moves).toEqual(['e2e4']);
  });

  it('asks which piece to promote to', async () => {
    const { fireEvent } = await import('@testing-library/react');
    const moves: string[] = [];
    render(
      <Board
        fen="8/4P3/8/8/8/8/8/4K2k w - - 0 1"
        dests={new Map([['e7', ['e8']]])}
        onMove={(f, t, p) => moves.push(`${f}${t}${p ?? ''}`)}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'e7, pion blanc' }), { detail: 0 });
    fireEvent.click(screen.getByRole('button', { name: /^e8/ }), { detail: 0 });
    expect(screen.getByRole('dialog', { name: 'Choix de la promotion' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Cavalier' }));
    expect(moves).toEqual(['e7e8n']);
  });
});
