import { useColorScheme } from 'react-native';
import { palette, type Palette } from './tokens';

export function useTheme(): { scheme: 'light' | 'dark'; colors: Palette } {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  return { scheme, colors: palette[scheme] };
}
