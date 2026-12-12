// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { Sidebar } from './Sidebar';

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Sidebar />
    </MemoryRouter>,
  );
}

describe('Sidebar', () => {
  it('lists every section of the app', () => {
    renderAt('/new');
    for (const label of [
      'Nouvelle partie',
      'Partie coachée',
      'Mode test',
      'Revues de parties',
      'Statistiques',
      'Paramètres et API',
    ]) {
      expect(screen.getByRole('link', { name: label })).toBeInTheDocument();
    }
  });

  it('marks the reviews entry active on a review page', () => {
    renderAt('/review/abc');
    expect(screen.getByRole('link', { name: 'Revues de parties' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });
});
