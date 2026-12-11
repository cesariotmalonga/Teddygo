import { Pressable, StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';

import { radius } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

type Props = ViewProps & { onPress?: () => void; raised?: boolean; style?: StyleProp<ViewStyle> };

export function Card({ onPress, raised, style, children, ...rest }: Props) {
  const { colors, scheme } = useTheme();
  const look = [
    styles.card,
    { backgroundColor: colors.surface, borderColor: colors.border },
    raised && scheme === 'light' && { shadowColor: '#143219', shadowOpacity: 0.1, shadowRadius: 16, shadowOffset: { width: 0, height: 6 }, elevation: 3 },
    style,
  ];
  if (onPress) {
    return (
      <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [look, pressed && { opacity: 0.85 }]} {...rest}>
        {children}
      </Pressable>
    );
  }
  return (
    <View style={look} {...rest}>
      {children}
    </View>
  );
}

export function Divider({ inset = 0, style }: { inset?: number; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  return <View style={[{ height: StyleSheet.hairlineWidth * 2, backgroundColor: colors.border, marginLeft: inset }, style]} />;
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.card, borderWidth: 1 },
});
