import { Pressable, StyleSheet, Text } from 'react-native';

import { font, radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

type Props = { label: string; onPress?: () => void; variant?: 'primary' | 'secondary' };

export function PrimaryButton({ label, onPress, variant = 'primary' }: Props) {
  const { colors } = useTheme();
  const primary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: primary ? colors.primary : colors.surfaceRaised, borderColor: colors.border },
        pressed && { opacity: 0.8 },
      ]}>
      <Text style={[styles.label, { color: primary ? colors.onPrimary : colors.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { minHeight: 52, borderRadius: radius.md, borderWidth: 1, paddingHorizontal: spacing.lg, alignItems: 'center', justifyContent: 'center', flex: 1 },
  label: { fontSize: font.body, fontWeight: '700' },
});
