import { BOTS, DEFAULT_BOT_ID, type BotId } from '../bots/bots';
import { CADENCES, type CadenceId } from './cadences';

export type GameMode = 'coach' | 'test';
export type ColorChoice = 'w' | 'r' | 'b';

export interface NewGameSettings {
  botId: BotId;
  mode: GameMode;
  clock: boolean;
  cadence: CadenceId;
  color: ColorChoice;
}

export const DEFAULT_SETTINGS: NewGameSettings = {
  botId: DEFAULT_BOT_ID,
  mode: 'coach',
  clock: true,
  cadence: '10',
  color: 'w',
};

const STORAGE_KEY = 'coach64.newGame';

/** Keeps only valid fields from untrusted stored data. */
export function sanitizeSettings(raw: unknown): NewGameSettings {
  const value = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
  const pick = <T>(candidate: unknown, allowed: readonly T[], fallback: T): T =>
    allowed.includes(candidate as T) ? (candidate as T) : fallback;
  return {
    botId: pick(
      value.botId,
      BOTS.map((b) => b.id),
      DEFAULT_SETTINGS.botId,
    ),
    mode: pick<GameMode>(value.mode, ['coach', 'test'], DEFAULT_SETTINGS.mode),
    clock: typeof value.clock === 'boolean' ? value.clock : DEFAULT_SETTINGS.clock,
    cadence: pick(
      value.cadence,
      CADENCES.map((c) => c.id),
      DEFAULT_SETTINGS.cadence,
    ),
    color: pick<ColorChoice>(value.color, ['w', 'r', 'b'], DEFAULT_SETTINGS.color),
  };
}

export function loadSettings(storage: Pick<Storage, 'getItem'> = localStorage): NewGameSettings {
  try {
    const text = storage.getItem(STORAGE_KEY);
    return sanitizeSettings(text ? JSON.parse(text) : null);
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(
  settings: NewGameSettings,
  storage: Pick<Storage, 'setItem'> = localStorage,
): void {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Private mode or full storage: remembering the choice is optional.
  }
}

/** Resolves "Aléatoire" into a real colour. */
export function resolveColor(choice: ColorChoice, rng: () => number = Math.random): 'w' | 'b' {
  if (choice === 'r') return rng() < 0.5 ? 'w' : 'b';
  return choice;
}
