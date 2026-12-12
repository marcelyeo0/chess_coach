import { createContext } from 'react';
import { DEFAULT_APP_SETTINGS, type AppSettings } from '../../shared/appSettings';

export interface SettingsValue {
  settings: AppSettings;
  update: (patch: Partial<AppSettings>) => void;
  /** Replaces the settings with values loaded from the server. */
  replace: (next: AppSettings) => void;
}

export const SettingsContext = createContext<SettingsValue>({
  settings: DEFAULT_APP_SETTINGS,
  update: () => undefined,
  replace: () => undefined,
});
