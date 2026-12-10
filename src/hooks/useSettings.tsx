// hooks/useSettings.tsx – settings as control → state → style (C5).
//   control: a Switch on the Settings screen calls setHighContrast / setDataSaver
//   state:   this context holds the values and saves every change to the database
//   style:   useTheme() picks the theme from the state; components style themselves from it
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { DEFAULT_SETTINGS, loadSettings, updateSettings, type AppSettings } from '../db/settingsRepo';
import { highContrastTheme, standardTheme, type Theme } from '../theme/theme';

type SettingsContextValue = {
  settings: AppSettings;
  ready: boolean;
  /** true when the last change could not be written to the database */
  saveFailed: boolean;
  setHighContrast: (on: boolean) => void;
  setDataSaver: (on: boolean) => void;
  setLastQuery: (query: string) => void;
};

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [ready, setReady] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    loadSettings()
      .then((s) => alive && setSettings(s))
      .catch(() => {
        // Defaults are a safe fallback; the app still works.
      })
      .finally(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, []);

  const change = useCallback((patch: Partial<AppSettings>) => {
    setSettings((s) => ({ ...s, ...patch })); // the UI changes at once…
    updateSettings(patch) // …and the database follows
      .then(() => setSaveFailed(false))
      .catch(() => setSaveFailed(true));
  }, []);

  const value = useMemo<SettingsContextValue>(
    () => ({
      settings,
      ready,
      saveFailed,
      setHighContrast: (on) => change({ highContrast: on }),
      setDataSaver: (on) => change({ dataSaver: on }),
      setLastQuery: (query) => change({ lastQuery: query }),
    }),
    [settings, ready, saveFailed, change],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}

/** The style half of control → state → style. */
export function useTheme(): Theme {
  const { settings } = useSettings();
  return settings.highContrast ? highContrastTheme : standardTheme;
}
