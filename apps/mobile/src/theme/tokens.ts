/**
 * Jetons de design TEDDYGO (charte : vert #57BD5D, bleu #4295E3).
 * Texte des boutons verts en sombre (#0E1A12) : blanc sur vert = 2,37:1, illisible au soleil.
 */
export const brand = {
  green: '#57BD5D',
  greenDark: '#3E9A44',
  blue: '#4295E3',
  ink: '#0E1A12',
} as const;

export const palette = {
  light: {
    background: '#FFFFFF',
    surface: '#F3F6F4',
    surfaceRaised: '#FFFFFF',
    border: '#DDE4DF',
    text: '#0E1A12',
    textMuted: '#5B6B60',
    primary: brand.green,
    onPrimary: brand.ink,
    accent: brand.blue,
    danger: '#C62828',
  },
  dark: {
    background: '#0B0F0C',
    surface: '#151B17',
    surfaceRaised: '#1D2520',
    border: '#2A342D',
    text: '#F1F5F2',
    textMuted: '#A3B0A7',
    primary: brand.green,
    onPrimary: brand.ink,
    accent: '#6BB0F0',
    danger: '#EF6B6B',
  },
} as const;

export type Palette = { [K in keyof typeof palette.light]: string };

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;
export const radius = { sm: 8, md: 14, lg: 22, pill: 999 } as const;
export const font = { body: 16, small: 13, title: 22, hero: 28 } as const;
