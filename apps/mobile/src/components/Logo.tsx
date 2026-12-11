import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { brand, fontFamily } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

/** Logo texte TEDDYGO : noir sur vert en mode clair, vert sur noir en mode sombre (charte). */
export function Logo({ size = 17 }: { size?: number }) {
  const { scheme } = useTheme();
  const dark = scheme === 'dark';
  return (
    <View style={[styles.box, dark ? styles.dark : { backgroundColor: brand.green }]} accessibilityRole="header" accessibilityLabel="TEDDYGO">
      <AppText
        style={{
          fontFamily: fontFamily.extrabold,
          fontSize: size,
          letterSpacing: 0.5,
          color: dark ? brand.green : brand.ink,
          textShadowColor: dark ? '#1d5a22' : 'rgba(0,0,0,0.25)',
          textShadowOffset: { width: 1, height: 1 },
          textShadowRadius: 0,
        }}>
        TEDDYGO
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 9, alignSelf: 'flex-start' },
  dark: { backgroundColor: '#0B0D0C', borderWidth: 1, borderColor: '#2C332F' },
});
