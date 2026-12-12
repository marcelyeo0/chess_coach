// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MoveList } from './MoveList';

describe('MoveList', () => {
  it('shows moves in French notation, numbered by pairs', () => {
    render(<MoveList sans={['e4', 'e5', 'Nf3', 'Nc6', 'Bc4']} />);
    const rows = screen.getAllByRole('listitem').map((li) => li.textContent);
    expect(rows).toEqual(['1.e4e5', '2.Cf3Cc6', '3.Fc4']);
  });

  it('explains when no move was played', () => {
    render(<MoveList sans={[]} />);
    expect(screen.getByText('Aucun coup joué pour l’instant.')).toBeInTheDocument();
  });
});
