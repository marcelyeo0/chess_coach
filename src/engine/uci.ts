/** Pure parsing helpers for the UCI protocol spoken by Stockfish. */

/** Score from the point of view of the side to move (UCI convention). */
export type Score = { kind: 'cp'; value: number } | { kind: 'mate'; value: number };

export interface InfoLine {
  depth: number;
  multipv: number;
  score: Score;
  pv: string[];
  bound?: 'lower' | 'upper';
  nodes?: number;
  nps?: number;
}

export interface BestMove {
  /** null when the position has no legal move ("bestmove (none)"). */
  best: string | null;
  ponder?: string;
}

export interface UciOption {
  name: string;
  type: string;
  default?: string;
  min?: number;
  max?: number;
}

/** Parses an "info ... score ... pv ..." line. Returns null for lines without a scored PV. */
export function parseInfo(line: string): InfoLine | null {
  if (!line.startsWith('info ')) return null;
  const tokens = line.trim().split(/\s+/);
  let depth: number | undefined;
  let multipv = 1;
  let score: Score | undefined;
  let bound: InfoLine['bound'];
  let nodes: number | undefined;
  let nps: number | undefined;
  let pv: string[] = [];

  for (let i = 1; i < tokens.length; i++) {
    const t = tokens[i];
    const next = tokens[i + 1];
    switch (t) {
      case 'depth':
        depth = Number(next);
        i++;
        break;
      case 'multipv':
        multipv = Number(next);
        i++;
        break;
      case 'nodes':
        nodes = Number(next);
        i++;
        break;
      case 'nps':
        nps = Number(next);
        i++;
        break;
      case 'score': {
        const kind = tokens[i + 1];
        const value = Number(tokens[i + 2]);
        if ((kind === 'cp' || kind === 'mate') && Number.isFinite(value)) {
          score = { kind, value };
        }
        i += 2;
        if (tokens[i + 1] === 'lowerbound' || tokens[i + 1] === 'upperbound') {
          bound = tokens[i + 1] === 'lowerbound' ? 'lower' : 'upper';
          i++;
        }
        break;
      }
      case 'pv':
        pv = tokens.slice(i + 1);
        i = tokens.length;
        break;
      default:
        break;
    }
  }

  if (depth === undefined || !score || pv.length === 0) return null;
  const info: InfoLine = { depth, multipv, score, pv };
  if (bound) info.bound = bound;
  if (nodes !== undefined) info.nodes = nodes;
  if (nps !== undefined) info.nps = nps;
  return info;
}

export function parseBestMove(line: string): BestMove | null {
  const match = /^bestmove\s+(\S+)(?:\s+ponder\s+(\S+))?/.exec(line.trim());
  if (!match) return null;
  const best = match[1] === '(none)' || match[1] === '0000' ? null : (match[1] ?? null);
  return match[2] ? { best, ponder: match[2] } : { best };
}

export function parseOption(line: string): UciOption | null {
  const match = /^option name (.+?) type (\S+)(.*)$/.exec(line.trim());
  if (!match) return null;
  const option: UciOption = { name: match[1] ?? '', type: match[2] ?? '' };
  const rest = match[3] ?? '';
  const def = /\bdefault (\S*)/.exec(rest);
  const min = /\bmin (-?\d+)/.exec(rest);
  const max = /\bmax (-?\d+)/.exec(rest);
  if (def) option.default = def[1];
  if (min) option.min = Number(min[1]);
  if (max) option.max = Number(max[1]);
  return option;
}

/** Converts a side-to-move score to White's point of view. */
export function toWhitePov(score: Score, turn: 'w' | 'b'): Score {
  return turn === 'w' ? score : { kind: score.kind, value: -score.value };
}

/** "+0.3", "-1.2", "M3" or "-M2" from a White-POV score. */
export function formatScore(score: Score): string {
  if (score.kind === 'mate') return `${score.value < 0 ? '-' : ''}M${Math.abs(score.value)}`;
  const pawns = score.value / 100;
  return `${pawns >= 0 ? '+' : ''}${pawns.toFixed(1)}`;
}

/** Builds the "position" command for a FEN and optional moves. */
export function positionCommand(fen: string, moves: readonly string[] = []): string {
  return `position fen ${fen}${moves.length ? ` moves ${moves.join(' ')}` : ''}`;
}

export interface GoOptions {
  depth?: number;
  movetime?: number;
  nodes?: number;
}

export function goCommand({ depth, movetime, nodes }: GoOptions): string {
  const parts = ['go'];
  if (depth !== undefined) parts.push('depth', String(depth));
  if (movetime !== undefined) parts.push('movetime', String(movetime));
  if (nodes !== undefined) parts.push('nodes', String(nodes));
  if (parts.length === 1) parts.push('depth', '12');
  return parts.join(' ');
}
