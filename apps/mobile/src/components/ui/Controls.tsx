import { Pressable, StyleSheet, View } from 'react-native';

import { fontFamily } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import { AppText } from './AppText';

export function Radio({ on }: { on: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.radio, { borderColor: on ? colors.primary : colors.border }]}>
      {on ? <View style={[styles.radioDot, { backgroundColor: colors.primary }]} /> : null}
    </View>
  );
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: on }}
      hitSlop={8}
      onPress={() => onChange(!on)}
      style={[styles.toggle, { backgroundColor: on ? colors.primary : colors.border }]}>
      <View style={[styles.knob, on ? { right: 3 } : { left: 3 }]} />
    </Pressable>
  );
}

/** Sélecteur à onglets (Historique / Favoris, En attente / Historique…). */
export function Segmented<T extends string>({ options, value, onChange, compact }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; compact?: boolean }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.seg, { backgroundColor: colors.surfaceMuted, borderRadius: compact ? 12 : 14, padding: compact ? 3 : 4 }]}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(o.value)}
            style={[
              compact ? styles.segItemCompact : styles.segItem,
              on && { backgroundColor: compact ? colors.primary : colors.surface },
            ]}>
            <AppText
              style={{
                fontFamily: fontFamily.bold,
                fontSize: compact ? 12 : 14,
                color: on ? (compact ? colors.onPrimary : colors.text) : colors.textMuted,
              }}>
              {o.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 12, height: 12, borderRadius: 6 },
  toggle: { width: 48, height: 28, borderRadius: 14 },
  knob: { position: 'absolute', top: 3, width: 22, height: 22, borderRadius: 11, backgroundColor: '#fff', elevation: 2, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 2, shadowOffset: { width: 0, height: 1 } },
  seg: { flexDirection: 'row' },
  segItem: { flex: 1, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  segItemCompact: { paddingHorizontal: 10, height: 28, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
});
