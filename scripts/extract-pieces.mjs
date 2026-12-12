// Extracts the 12 cburnett piece SVGs (Colin M.L. Burnett, GPL/BSD/CC BY-SA)
// from chessground's CSS into public/pieces/{w,b}{K,Q,R,B,N,P}.svg.
// Usage: npm i --no-save chessground && node scripts/extract-pieces.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const css = readFileSync('node_modules/chessground/assets/chessground.cburnett.css', 'utf8');
const ROLES = { pawn: 'P', knight: 'N', bishop: 'B', rook: 'R', queen: 'Q', king: 'K' };
const COLORS = { white: 'w', black: 'b' };
const rule =
  /piece\.(\w+)\.(white|black)\s*\{\s*background-image:\s*url\('data:image\/svg\+xml;base64,([^']+)'\)/g;

mkdirSync('public/pieces', { recursive: true });
let count = 0;
for (const [, role, color, b64] of css.matchAll(rule)) {
  const code = ROLES[role];
  if (!code) continue;
  let svg = Buffer.from(b64, 'base64').toString('utf8');
  // Add a viewBox so the pieces scale with their square.
  if (!svg.includes('viewBox')) svg = svg.replace('<svg ', '<svg viewBox="0 0 45 45" ');
  writeFileSync(`public/pieces/${COLORS[color]}${code}.svg`, svg.trim() + '\n');
  count++;
}
if (count !== 12) {
  throw new Error(`Expected 12 pieces, found ${count}`);
}
console.log('Extracted 12 cburnett pieces into public/pieces/');
