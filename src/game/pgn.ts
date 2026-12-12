const RESULTS = new Set(['*', '1-0', '0-1', '1/2-1/2']);

/** Number of half-moves in a PGN, without replaying it. */
export function countPlies(pgn: string): number {
  const body = pgn
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/\{[^}]*\}/g, ' ')
    .replace(/\d+\.(\.\.)?/g, ' ');
  return body.split(/\s+/).filter((token) => token && !RESULTS.has(token)).length;
}
