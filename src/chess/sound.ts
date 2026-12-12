/** Short, discreet move sounds synthesised with Web Audio (no audio files to ship). */
let context: AudioContext | null = null;

function audio(): AudioContext | null {
  if (typeof window === 'undefined' || typeof window.AudioContext === 'undefined') return null;
  context ??= new window.AudioContext();
  return context;
}

export function playMoveSound(kind: 'move' | 'capture' | 'end' = 'move'): void {
  const ctx = audio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(kind === 'capture' ? 330 : kind === 'end' ? 520 : 440, now);
  osc.frequency.exponentialRampToValueAtTime(kind === 'end' ? 260 : 180, now + 0.09);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(kind === 'capture' ? 0.12 : 0.08, now + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + (kind === 'end' ? 0.35 : 0.12));
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.4);
}
