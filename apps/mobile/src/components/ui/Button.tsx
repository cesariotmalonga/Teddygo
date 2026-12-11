import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { fontFamily } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import { AppText } from './AppText';
import { Icon } from './Icon';

type Props = {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'dark';
  icon?: LucideIcon;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  height?: number;
};

export function Button({ label, onPress, variant = 'primary', icon, disabled, style, height = 52 }: Props) {
  const { colors } = useTheme();
  const bg = { primary: colors.primary, secondary: colors.surface, dark: colors.text }[variant];
  const fg = { primary: colors.onPrimary, secondary: colors.text, dark: colors.background }[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        { height, borderRadius: height / 2, backgroundColor: bg },
        variant === 'secondary' && { borderWidth: 1.5, borderColor: colors.border },
        (pressed || disabled) && { opacity: disabled ? 0.5 : 0.85 },
        style,
      ]}>
      <View style={styles.row}>
        {icon ? <Icon icon={icon} size={18} color={fg} /> : null}
        <AppText style={[styles.label, { color: fg }]}>{label}</AppText>
      </View>
    </Pressable>
  );
}

export function IconButton({ icon, onPress, color, label, style, badge }: { icon: LucideIcon; onPress?: () => void; color?: string; label: string; style?: StyleProp<ViewStyle>; badge?: boolean }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      onPress={onPress}
      style={({ pressed }) => [styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && { opacity: 0.7 }, style]}>
      <Icon icon={icon} size={20} color={color ?? colors.text} />
      {badge ? <View style={[styles.badge, { backgroundColor: colors.danger, borderColor: colors.surface }]} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { fontFamily: fontFamily.bold, fontSize: 16 },
  iconBtn: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: 10, right: 11, width: 10, height: 10, borderRadius: 5, borderWidth: 2 },
});
