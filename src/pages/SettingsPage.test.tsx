// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '../api/client';
import { SettingsProvider } from '../settings/SettingsContext';
import { SettingsPage } from './SettingsPage';

vi.mock('../api/client', async (importOriginal) => {
  const original: object = await importOriginal();
  return { ...original, api: { models: vi.fn() } };
});

describe('SettingsPage', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.mocked(api.models).mockResolvedValue({
      active: 'claude-opus-5-5',
      checkedOn: '2026-12-12',
      source: 'https://example.invalid',
      models: [
        { id: 'claude-opus-5-5', label: 'Claude Opus 5.5', input: 4, output: 20 },
        { id: 'claude-haiku-5-5', label: 'Claude Haiku 5.5', input: 0.1, output: 0.5 },
      ],
    });
  });

  it('saves budget, model and sound', async () => {
    const onChange = vi.fn();
    render(
      <SettingsProvider onChange={onChange}>
        <MemoryRouter>
          <SettingsPage />
        </MemoryRouter>
      </SettingsProvider>,
    );
    const select = await screen.findByRole('combobox', { name: 'Modèle du coach' });
    await screen.findByText(/Claude Haiku 5.5/);
    fireEvent.change(select, { target: { value: 'claude-haiku-5-5' } });
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ model: 'claude-haiku-5-5' }),
    );

    const budget = screen.getByRole('textbox', { name: 'Budget mensuel (€)' });
    fireEvent.change(budget, { target: { value: '7,5' } });
    fireEvent.blur(budget);
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ monthlyBudgetEur: 7.5 }));

    fireEvent.click(screen.getByRole('switch', { name: 'Son des coups' }));
    expect(onChange).toHaveBeenLastCalledWith(expect.objectContaining({ sound: false }));
    expect(screen.getByText(/Colin M.L. Burnett/)).toBeInTheDocument();
  });
});
