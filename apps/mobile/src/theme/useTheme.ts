import { useAppTheme } from './ThemeProvider';
import type { Palette } from './tokens';

export function useTheme(): { scheme: 'light' | 'dark'; colors: Palette } {
  const { scheme, colors } = useAppTheme();
  return { scheme, colors };
}
