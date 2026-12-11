/**
 * Jetons de design TEDDYGO (charte : vert #57BD5D, bleu #4295E3), alignés sur les maquettes.
 * Texte des boutons verts en sombre (#0E1A12) : blanc sur vert = 2,37:1, illisible au soleil.
 * `green` / `info` sont les teintes lisibles en texte ; `primary` / `brandBlue` les teintes de marque.
 */
export const brand = {
  green: '#57BD5D',
  greenDark: '#3E9A44',
  blue: '#4295E3',
  ink: '#0E1A12',
  star: '#F2B01E',
} as const;

export const palette = {
  light: {
    background: '#F6F8F6',
    surface: '#FFFFFF',
    surfaceRaised: '#FFFFFF',
    surfaceMuted: '#EEF2EF',
    border: '#E3E8E4',
    text: '#1A1D1B',
    textMuted: '#5E6A63',
    primary: brand.green,
    onPrimary: brand.ink,
    green: '#2E7D34',
    greenBg: '#E6F4E7',
    accent: brand.blue,
    brandBlue: brand.blue,
    info: '#1F6FBF',
    infoBg: '#E5F0FB',
    warn: '#7A5300',
    warnBg: '#FFF4DC',
    danger: '#C62828',
    dangerBg: '#FDECEC',
    shadow: 'rgba(20,40,25,0.12)',
    mapLand: '#EEF1EC',
    mapLand2: '#E2E8DF',
    mapWater: '#BFDDF5',
    mapRoad: '#FFFFFF',
    mapRoadMain: '#F9E9B8',
  },
  dark: {
    background: '#121614',
    surface: '#1C211E',
    surfaceRaised: '#242A26',
    surfaceMuted: '#242A26',
    border: '#2C332F',
    text: '#F2F5F3',
    textMuted: '#9AA59F',
    primary: brand.green,
    onPrimary: brand.ink,
    green: '#57BD5D',
    greenBg: '#1E3322',
    accent: '#6BB0F0',
    brandBlue: brand.blue,
    info: '#6FB8F5',
    infoBg: '#17293A',
    warn: '#F5C66B',
    warnBg: '#3A2E12',
    danger: '#FF6B6B',
    dangerBg: '#3A1C1C',
    shadow: 'rgba(0,0,0,0.45)',
    mapLand: '#1A201C',
    mapLand2: '#1F2721',
    mapWater: '#14283A',
    mapRoad: '#2C3530',
    mapRoadMain: '#3A3D2C',
  },
} as const;

export type Palette = { [K in keyof typeof palette.light]: string };

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;
export const radius = { sm: 8, md: 14, card: 16, lg: 22, pill: 999 } as const;
export const font = { tiny: 11, xs: 12, small: 13, body: 16, h3: 16, h2: 20, title: 22, hero: 28 } as const;

/** Familles chargées dans le layout racine (Manrope pour les titres, police système pour le texte courant). */
export const fontFamily = {
  semibold: 'Manrope_600SemiBold',
  bold: 'Manrope_700Bold',
  extrabold: 'Manrope_800ExtraBold',
} as const;

/** Couleurs d'avatar par initiale (comme dans les maquettes). */
export const avatarColors: Record<string, string> = {
  K: '#2E7D34',
  A: '#B4593B',
  S: '#1F6FBF',
  C: '#6B4FA8',
  M: '#A36A00',
  F: '#9C2F6B',
};
