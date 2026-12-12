import { expect, test } from '@playwright/test';
import { playMove, startGame } from './helpers';

test('the coach shows engine scenarios and previews them on the board', async ({ page }) => {
  await startGame(page, 'coach');
  await expect(page.getByRole('img', { name: /Évaluation/i })).toBeVisible();

  const firstScenario = page.locator('.coach-card__head').first();
  await expect(firstScenario).toBeVisible({ timeout: 45_000 });
  // No API key in e2e: the engine lines still show, with a clear notice.
  await expect(page.getByText(/Aucune clé d.API/)).toBeVisible();

  await firstScenario.click();
  await page.getByRole('button', { name: 'Suivant ›' }).click();
  await expect(page.getByRole('button', { name: 'Position réelle' })).toBeEnabled();

  await page.getByRole('button', { name: 'Position réelle' }).click();
  await playMove(page, 'e2', 'e4', 2);
  await expect(page.getByText(/Consommation API|Conso API/).first()).toBeVisible();
});
