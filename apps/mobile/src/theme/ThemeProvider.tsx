import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { palette, type Palette } from './tokens';

export type Appearance = 'system' | 'light' | 'dark';
type Ctx = {
  scheme: 'light' | 'dark';
  colors: Palette;
  appearance: Appearance;
  setAppearance: (a: Appearance) => void;
};

const STORAGE_KEY = 'teddygo.appearance';
const ThemeContext = createContext<Ctx | null>(null);

/** Apparence choisie dans le menu (Système / Clair / Sombre), gardée sur le téléphone. */
export function AppThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [appearance, setAppearanceState] = useState<Appearance>('system');

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((v) => {
        if (v === 'light' || v === 'dark' || v === 'system') setAppearanceState(v);
      })
      .catch(() => {});
  }, []);

  const value = useMemo<Ctx>(() => {
    const scheme = appearance === 'system' ? (system === 'dark' ? 'dark' : 'light') : appearance;
    return {
      scheme,
      colors: palette[scheme],
      appearance,
      setAppearance: (a) => {
        setAppearanceState(a);
        AsyncStorage.setItem(STORAGE_KEY, a).catch(() => {});
      },
    };
  }, [appearance, system]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme(): Ctx {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useAppTheme doit être utilisé dans AppThemeProvider');
  return ctx;
}
