import { useCallback, useMemo, useState, type ReactNode } from 'react';
import {
  DEFAULT_APP_SETTINGS,
  sanitizeAppSettings,
  type AppSettings,
} from '../../shared/appSettings';
import { SettingsContext } from './settingsContextValue';

const CACHE_KEY = 'coach64.settings';

function readCache(): AppSettings {
  try {
    return sanitizeAppSettings(JSON.parse(localStorage.getItem(CACHE_KEY) ?? 'null'));
  } catch {
    return DEFAULT_APP_SETTINGS;
  }
}

function writeCache(settings: AppSettings) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(settings));
  } catch {
    // Optional cache.
  }
}

export function SettingsProvider({
  children,
  onChange,
}: {
  children: ReactNode;
  onChange?: (settings: AppSettings) => void;
}) {
  const [settings, setSettings] = useState<AppSettings>(readCache);

  const replace = useCallback((next: AppSettings) => {
    writeCache(next);
    setSettings(next);
  }, []);

  const update = useCallback(
    (patch: Partial<AppSettings>) => {
      setSettings((current) => {
        const next = sanitizeAppSettings({ ...current, ...patch });
        writeCache(next);
        onChange?.(next);
        return next;
      });
    },
    [onChange],
  );

  const value = useMemo(() => ({ settings, update, replace }), [settings, update, replace]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}
