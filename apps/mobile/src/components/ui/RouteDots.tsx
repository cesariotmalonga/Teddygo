import { View } from 'react-native';

import { useTheme } from '@/theme/useTheme';

/** Rond bleu (départ) – trait – carré vert (arrivée), comme sur les maquettes. */
export function RouteDots({ gap = 18, size = 10 }: { gap?: number; size?: number }) {
  const { colors } = useTheme();
  return (
    <View style={{ alignItems: 'center', gap: 2 }}>
      <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: size / 4, borderColor: colors.brandBlue }} />
      <View style={{ width: 2, height: gap, backgroundColor: colors.border }} />
      <View style={{ width: size, height: size, borderRadius: size / 5, backgroundColor: colors.primary }} />
    </View>
  );
}
