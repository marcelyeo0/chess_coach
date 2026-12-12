// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { NewGamePage } from './NewGamePage';

function renderPage() {
  render(
    <MemoryRouter initialEntries={['/new']}>
      <Routes>
        <Route path="/new" element={<NewGamePage />} />
        <Route path="/play/:id" element={<h1>Partie coachée</h1>} />
        <Route path="/test/:id" element={<h1>Mode test</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('NewGamePage', () => {
  beforeEach(() => localStorage.clear());

  it('lists the five bots and summarises the default choice', () => {
    renderPage();
    expect(screen.getAllByRole('button', { name: /Bot / })).toHaveLength(5);
    expect(
      screen.getByText('Bot Fou (1400) · 10 min rapide · blancs · partie coachée'),
    ).toBeTruthy();
  });

  it('hides the time controls when the clock is off and remembers it', () => {
    renderPage();
    fireEvent.click(screen.getByRole('switch', { name: 'Activer le chronomètre' }));
    expect(screen.getByText(/Sans limite de temps/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /15 \| 10/ })).toBeNull();
    expect(JSON.parse(localStorage.getItem('coach64.newGame') ?? '{}').clock).toBe(false);
  });

  it('starts a test game on the test screen', async () => {
    renderPage();
    fireEvent.click(screen.getByRole('button', { name: /Mode test/ }));
    fireEvent.click(screen.getByRole('button', { name: /Bot Roi/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Lancer la partie' }));
    expect(await screen.findByRole('heading', { name: 'Mode test' })).toBeInTheDocument();
    const games = JSON.parse(localStorage.getItem('coach64.games') ?? '{}');
    expect(Object.values(games)).toHaveLength(1);
  });
});
