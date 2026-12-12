// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from './App';

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>,
  );
}

describe('AppRoutes', () => {
  it('redirects the root to the new game screen', () => {
    renderAt('/');
    expect(screen.getByRole('heading', { level: 1, name: 'Nouvelle partie' })).toBeInTheDocument();
  });

  it.each([
    ['/settings', 'Paramètres et API'],
    ['/games', 'Revues de parties'],
    ['/stats', 'Statistiques'],
  ])('renders %s', (path, title) => {
    renderAt(path);
    expect(screen.getByRole('heading', { level: 1, name: title })).toBeInTheDocument();
  });
});
