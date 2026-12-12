const EUR = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });
const EUR_PRECISE = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 3,
  maximumFractionDigits: 3,
});

/** "1,84 €"; amounts below one cent keep three decimals ("0,004 €"). */
export function formatEur(amount: number): string {
  if (amount > 0 && amount < 0.01) return EUR_PRECISE.format(amount).replace(/\u202f|\u00a0/g, ' ');
  return EUR.format(amount).replace(/\u202f|\u00a0/g, ' ');
}

/** "12,4 k jetons" style: 12 400 → "12,4 k". */
export function formatTokens(tokens: number): string {
  if (tokens < 1000) return String(tokens);
  return `${(tokens / 1000).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} k`;
}
