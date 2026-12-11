import type { LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { fontFamily } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import { AppText } from './AppText';
import { Icon } from './Icon';

/** Pastille cliquable (filtres, raccourcis). `on` = sélectionnée. */
export function Chip({ label, icon, on, onPress, height = 34 }: { label: string; icon?: LucideIcon; on?: boolean; onPress?: () => void; height?: number }) {
  const { colors } = useTheme();
  const fg = on ? colors.background : colors.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!on }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        { height, borderRadius: height / 2, backgroundColor: on ? colors.text : colors.surface, borderColor: on ? colors.text : colors.border },
        pressed && { opacity: 0.8 },
      ]}>
      {icon ? <Icon icon={icon} size={15} color={fg} /> : null}
      <AppText style={[styles.label, { color: fg }]} numberOfLines={1}>
        {label}
      </AppText>
    </Pressable>
  );
}

export type TagTone = 'green' | 'blue' | 'neutral' | 'warn';

/** Étiquette d'information non cliquable. */
export function Tag({ label, icon, tone = 'neutral', height = 24 }: { label: string; icon?: LucideIcon; tone?: TagTone; height?: number }) {
  const { colors } = useTheme();
  const [bg, fg] = {
    green: [colors.greenBg, colors.green],
    blue: [colors.infoBg, colors.info],
    neutral: [colors.surfaceMuted, colors.textMuted],
    warn: [colors.warnBg, colors.warn],
  }[tone];
  return (
    <View style={[styles.tag, { backgroundColor: bg, height, borderRadius: height / 2 }]}>
      {icon ? <Icon icon={icon} size={13} color={fg} /> : null}
      <AppText style={[styles.tagLabel, { color: fg }]} numberOfLines={1}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: { paddingHorizontal: 14, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  label: { fontFamily: fontFamily.semibold, fontSize: 13 },
  tag: { paddingHorizontal: 9, flexDirection: 'row', alignItems: 'center', gap: 4 },
  tagLabel: { fontFamily: fontFamily.semibold, fontSize: 12 },
});
