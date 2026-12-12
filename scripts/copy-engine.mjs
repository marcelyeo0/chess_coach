// Copies the Stockfish WASM build (lite, single-threaded: no COOP/COEP headers needed)
// from node_modules into public/engine so Vite serves it as a static Web Worker.
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';

const SOURCE = 'node_modules/stockfish/bin';
const FILES = ['stockfish-19-lite-single.js', 'stockfish-19-lite-single.wasm'];

if (!existsSync(SOURCE)) {
  console.warn('stockfish is not installed yet, skipping engine copy');
  process.exit(0);
}
mkdirSync('public/engine', { recursive: true });
for (const file of FILES) copyFileSync(`${SOURCE}/${file}`, `public/engine/${file}`);
console.log('Stockfish copied to public/engine/');
