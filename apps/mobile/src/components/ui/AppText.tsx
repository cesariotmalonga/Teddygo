import { StyleSheet, Text, type TextProps, type TextStyle } from 'react-native';

import { font, fontFamily } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

export type TextVariant = 'hero' | 'h1' | 'h2' | 'h3' | 'label' | 'body' | 'small' | 'xs' | 'price' | 'amount';
type Tone = 'default' | 'muted' | 'green' | 'info' | 'danger' | 'warn' | 'onPrimary';

type Props = TextProps & { variant?: TextVariant; tone?: Tone; weight?: 'regular' | 'bold' };

const base: Record<TextVariant, TextStyle> = {
  hero: { fontFamily: fontFamily.extrabold, fontSize: 36, letterSpacing: -0.5 },
  h1: { fontFamily: fontFamily.extrabold, fontSize: font.hero, lineHeight: 32, letterSpacing: -0.3 },
  h2: { fontFamily: fontFamily.bold, fontSize: font.h2, lineHeight: 24 },
  h3: { fontFamily: fontFamily.bold, fontSize: font.h3, lineHeight: 20 },
  label: { fontFamily: fontFamily.bold, fontSize: 14 },
  body: { fontSize: font.body, lineHeight: 21 },
  small: { fontSize: font.small, lineHeight: 18 },
  xs: { fontSize: font.xs, lineHeight: 16 },
  price: { fontFamily: fontFamily.extrabold, fontSize: 18 },
  amount: { fontFamily: fontFamily.extrabold, fontSize: 22 },
};

/** Texte TEDDYGO : Manrope pour les titres et montants, police système pour le texte courant. */
export function AppText({ variant = 'body', tone, weight, style, ...rest }: Props) {
  const { colors } = useTheme();
  const defaultTone: Tone = variant === 'small' || variant === 'xs' ? 'muted' : 'default';
  const color = {
    default: colors.text,
    muted: colors.textMuted,
    green: colors.green,
    info: colors.info,
    danger: colors.danger,
    warn: colors.warn,
    onPrimary: colors.onPrimary,
  }[tone ?? defaultTone];
  return (
    <Text
      {...rest}
      style={[base[variant], { color }, weight === 'bold' && styles.bold, style]}
    />
  );
}

const styles = StyleSheet.create({ bold: { fontWeight: '700' } });
