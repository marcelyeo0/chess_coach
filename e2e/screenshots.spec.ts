import { expect, test, type Page } from '@playwright/test';
import { playMove, startGame } from './helpers';

const DIR = 'docs/screenshots';
const shot = (page: Page, name: string) => page.screenshot({ path: `${DIR}/${name}.png` });

test('capture the README screenshots', async ({ page }) => {
  await page.goto('/new');
  await expect(page.getByRole('button', { name: 'Lancer la partie' })).toBeVisible();
  await shot(page, 'new-game');

  await startGame(page, 'coach');
  await playMove(page, 'e2', 'e4', 2);
  const scenario = page.locator('.coach-card__head').first();
  await expect(scenario).toBeVisible({ timeout: 45_000 });
  await scenario.click();
  await page.getByRole('button', { name: 'Suivant ›' }).click();
  await shot(page, 'coached-game');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Position réelle' }).click();
  await page.mouse.wheel(0, -5000);
  await page.screenshot({ path: `${DIR}/mobile-coached-game.png` });
  await page.setViewportSize({ width: 1440, height: 1000 });

  await startGame(page, 'test');
  await playMove(page, 'e2', 'e4', 2);
  await playMove(page, 'g1', 'f3', 4);
  await playMove(page, 'f1', 'c4', 6);
  await shot(page, 'test-mode');

  await page.getByRole('button', { name: 'Abandonner' }).click();
  await page.getByRole('button', { name: 'Terminer et voir la revue' }).click();
  await expect(page.locator('.review-card')).toBeVisible({ timeout: 60_000 });
  await page.keyboard.press('ArrowRight');
  await page.screenshot({ path: `${DIR}/review.png`, fullPage: true });

  await page.goto('/games');
  await expect(page.locator('.games__item').first()).toBeVisible();
  await shot(page, 'games');

  await page.goto('/stats');
  await expect(page.getByRole('heading', { name: 'Résultats par bot' })).toBeVisible();
  await shot(page, 'stats');

  await page.goto('/settings');
  await expect(page.getByRole('combobox', { name: 'Modèle du coach' })).toBeEnabled();
  await page.screenshot({ path: `${DIR}/settings.png`, fullPage: true });
});
