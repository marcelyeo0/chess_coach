import { useCallback, useEffect, useRef, useState } from 'react';
import type { Color } from '../chess/game';
import type { Cadence } from './cadences';
import {
  createClock,
  pressClock,
  remainingAt,
  startClock,
  stopClock,
  tickClock,
  type ClockState,
} from './clock';

const TICK_MS = 100;

export interface ClockControls {
  enabled: boolean;
  /** Remaining time to display, null without a clock. */
  remaining: (color: Color) => number | null;
  running: Color | null;
  start: (color: Color) => void;
  press: (mover: Color) => void;
  stop: () => void;
  restore: (state: ClockState) => void;
  snapshot: () => ClockState | null;
}

/** React wrapper around the pure clock; calls `onFlag` once when a side runs out of time. */
export function useClock(cadence: Cadence | null, onFlag: (color: Color) => void): ClockControls {
  const [state, setState] = useState<ClockState | null>(() =>
    cadence ? createClock(cadence.baseMs, cadence.incrementMs) : null,
  );
  const [now, setNow] = useState(() => Date.now());
  const stateRef = useRef(state);
  const onFlagRef = useRef(onFlag);

  useEffect(() => {
    onFlagRef.current = onFlag;
  }, [onFlag]);

  const commit = useCallback((next: ClockState | null) => {
    stateRef.current = next;
    setState(next);
  }, []);

  useEffect(() => {
    if (!state?.running) return;
    const id = window.setInterval(() => {
      const current = stateRef.current;
      const t = Date.now();
      setNow(t);
      if (!current) return;
      const ticked = tickClock(current, t);
      if (ticked.flagged && !current.flagged) {
        commit(ticked);
        onFlagRef.current(ticked.flagged);
      }
    }, TICK_MS);
    return () => window.clearInterval(id);
  }, [state?.running, commit]);

  const start = useCallback(
    (color: Color) => {
      if (stateRef.current) commit(startClock(stateRef.current, color, Date.now()));
    },
    [commit],
  );
  const press = useCallback(
    (mover: Color) => {
      if (stateRef.current) commit(pressClock(stateRef.current, mover, Date.now()));
    },
    [commit],
  );
  const stop = useCallback(() => {
    if (stateRef.current) commit(stopClock(stateRef.current, Date.now()));
  }, [commit]);
  const snapshot = useCallback(() => stateRef.current, []);

  return {
    enabled: state !== null,
    remaining: (color) => (state ? remainingAt(state, color, now) : null),
    running: state?.running ?? null,
    start,
    press,
    stop,
    restore: commit,
    snapshot,
  };
}
