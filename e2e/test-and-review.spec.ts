import { expect, test } from '@playwright/test';
import { playMove, startGame } from './helpers';

test('a test game ends in a saved review with classified moves', async ({ page }) => {
  await startGame(page, 'test');
  await expect(page.getByText('Enregistrement')).toBeVisible();
  await expect(page.getByText('Coach désactivé')).toBeVisible();

  await playMove(page, 'e2', 'e4', 2);
  await playMove(page, 'd1', 'h5', 4);
  await expect(page.getByRole('list', { name: 'Coups joués' })).toContainText('Dh5');

  await page.getByRole('button', { name: 'Abandonner' }).click();
  await expect(page.getByText(/Défaite/).first()).toBeVisible();
  await page.getByRole('button', { name: 'Terminer et voir la revue' }).click();
  await page.waitForURL(/\/review\//);

  await expect(page.getByRole('heading', { name: 'Revue de partie' })).toBeVisible();
  const card = page.locator('.review-card');
  await expect(card).toBeVisible({ timeout: 60_000 });
  await expect(card).toContainText('1. e4');
  await expect(page.getByRole('img', { name: /Courbe d’évaluation/ })).toBeVisible();
  await expect(page.getByText(/Coût de la revue : 0,00/)).toBeVisible();

  await page.keyboard.press('ArrowRight');
  await expect(card).toContainText('2. Dh5');
  await page.getByRole('button', { name: '‹ Coup précédent' }).click();
  await expect(card).toContainText('1. e4');

  await page.getByRole('link', { name: 'Toutes les parties' }).click();
  await expect(page.getByText(/Bot Pion .* Mode test/)).toBeVisible();
});
