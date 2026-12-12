import { expect, type Page } from '@playwright/test';

/** Starts a game against Bot Pion from the New game screen. */
export async function startGame(page: Page, mode: 'coach' | 'test') {
  await page.goto('/new');
  await page.getByRole('button', { name: /Bot Pion/ }).click();
  await page
    .getByRole('button', { name: mode === 'test' ? /Mode test/ : /Partie coachée/ })
    .click();
  const clock = page.getByRole('switch', { name: 'Activer le chronomètre' });
  if ((await clock.getAttribute('aria-checked')) === 'true') await clock.click();
  await page.getByRole('button', { name: 'Blancs', exact: true }).click();
  await page.getByRole('button', { name: 'Lancer la partie' }).click();
  await page.waitForURL(mode === 'test' ? /\/test\// : /\/play\//);
}

/** Plays a move with two clicks, then waits for the bot's reply. */
export async function playMove(page: Page, from: string, to: string, plyAfterReply: number) {
  await page.getByRole('button', { name: new RegExp(`^${from}\\b`) }).click();
  await page.getByRole('button', { name: new RegExp(`^${to}\\b`) }).click();
  await expect(page.locator('.board-column')).toHaveAttribute('data-plies', String(plyAfterReply), {
    timeout: 30_000,
  });
}
