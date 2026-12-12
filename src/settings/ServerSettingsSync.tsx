import { useEffect } from 'react';
import { api } from '../api/client';
import { useSettings } from './useSettings';

/** Loads the settings stored on the server once; the local cache is used until then. */
export function ServerSettingsSync() {
  const { replace } = useSettings();
  useEffect(() => {
    let cancelled = false;
    api
      .settings()
      .then((settings) => {
        if (!cancelled) replace(settings);
      })
      .catch(() => {
        // Server offline: keep the local copy.
      });
    return () => {
      cancelled = true;
    };
  }, [replace]);
  return null;
}
