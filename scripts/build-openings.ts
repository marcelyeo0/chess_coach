// Builds public/data/openings.json from the Lichess ECO dataset (CC0):
// https://github.com/lichess-org/chess-openings (files a.tsv … e.tsv).
// Usage: npx tsx scripts/build-openings.ts <folder with the tsv files>
import { Chess } from 'chess.js';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { positionKey } from '../src/openings/positionKey';

const folder = process.argv[2];
if (!folder) throw new Error('Usage: tsx scripts/build-openings.ts <tsv folder>');

const names: Array<[string, string]> = [];
const positions: Record<string, number> = {};

for (const letter of ['a', 'b', 'c', 'd', 'e']) {
  const lines = readFileSync(join(folder, `${letter}.tsv`), 'utf8')
    .trim()
    .split('\n')
    .slice(1);
  for (const line of lines) {
    const [eco, name, pgn] = line.split('\t');
    if (!eco || !name || !pgn) continue;
    const chess = new Chess();
    chess.loadPgn(pgn);
    const sans = chess.history();
    const replay = new Chess();
    for (const san of sans) {
      replay.move(san);
      const key = positionKey(replay.fen());
      if (!(key in positions)) positions[key] = -1;
    }
    names.push([eco, name]);
    // The full line names its final position (the most specific name wins on ties).
    positions[positionKey(replay.fen())] = names.length - 1;
  }
}

mkdirSync('public/data', { recursive: true });
writeFileSync('public/data/openings.json', JSON.stringify({ names, positions }));
console.log(`${names.length} openings, ${Object.keys(positions).length} book positions`);
