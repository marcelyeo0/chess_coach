import {
  DEFAULT_APP_SETTINGS,
  sanitizeAppSettings,
  type AppSettings,
} from '../../shared/appSettings';
import type { Db } from '../db/database';

/** User settings, one row per key, values stored as JSON. */
export function loadSettings(
  db: Db,
  userId: string,
  defaults: Partial<AppSettings> = {},
): AppSettings {
  const rows = db
    .prepare('SELECT key, value FROM settings WHERE user_id = ?')
    .all(userId) as Array<{
    key: string;
    value: string;
  }>;
  const stored: Record<string, unknown> = {};
  for (const row of rows) {
    try {
      stored[row.key] = JSON.parse(row.value);
    } catch {
      // Ignore a corrupted value: the default applies.
    }
  }
  return sanitizeAppSettings({ ...DEFAULT_APP_SETTINGS, ...defaults, ...stored });
}

export function saveSettings(db: Db, userId: string, patch: unknown): AppSettings {
  const next = sanitizeAppSettings({ ...loadSettings(db, userId), ...(patch as object) });
  const upsert = db.prepare(
    `INSERT INTO settings (user_id, key, value) VALUES (?, ?, ?)
     ON CONFLICT (user_id, key) DO UPDATE SET value = excluded.value`,
  );
  db.transaction(() => {
    for (const [key, value] of Object.entries(next)) upsert.run(userId, key, JSON.stringify(value));
  })();
  return next;
}
