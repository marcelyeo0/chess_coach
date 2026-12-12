export type CadenceId = '1' | '3' | '5' | '10' | '15+10' | '30';

export interface Cadence {
  id: CadenceId;
  label: string;
  kind: 'Bullet' | 'Blitz' | 'Rapide' | 'Classique';
  baseMs: number;
  incrementMs: number;
}

const min = (n: number) => n * 60_000;

export const CADENCES: readonly Cadence[] = [
  { id: '1', label: '1 min', kind: 'Bullet', baseMs: min(1), incrementMs: 0 },
  { id: '3', label: '3 min', kind: 'Blitz', baseMs: min(3), incrementMs: 0 },
  { id: '5', label: '5 min', kind: 'Blitz', baseMs: min(5), incrementMs: 0 },
  { id: '10', label: '10 min', kind: 'Rapide', baseMs: min(10), incrementMs: 0 },
  { id: '15+10', label: '15 | 10', kind: 'Rapide', baseMs: min(15), incrementMs: 10_000 },
  { id: '30', label: '30 min', kind: 'Classique', baseMs: min(30), incrementMs: 0 },
];

export function getCadence(id: string | null | undefined): Cadence | null {
  return CADENCES.find((c) => c.id === id) ?? null;
}

/** "Rapide 10 min · chrono activé" or "Sans chrono". */
export function cadenceLabel(id: string | null | undefined): string {
  const cadence = getCadence(id);
  return cadence ? `${cadence.kind} ${cadence.label} · chrono activé` : 'Sans chrono';
}
