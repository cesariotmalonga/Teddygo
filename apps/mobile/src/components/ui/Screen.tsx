import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/theme/useTheme';
import { AppText } from './AppText';
import { IconButton } from './Button';

type Props = {
  children: ReactNode;
  /** Titre avec flèche retour (écrans empilés). */
  title?: string;
  right?: ReactNode;
  /** Barre d'action fixée en bas (bouton principal). */
  footer?: ReactNode;
  scroll?: boolean;
  /** Laisse la place à la barre d'onglets flottante. */
  withTabBar?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
};

export function Screen({ children, title, right, footer, scroll = true, withTabBar, contentStyle }: Props) {
  const { colors } = useTheme();
  const router = useRouter();
  const bottomPad = withTabBar ? 120 : footer ? 24 : 32;
  return (
    <SafeAreaView edges={['top']} style={[styles.root, { backgroundColor: colors.background }]}>
      {title !== undefined ? (
        <View style={styles.header}>
          <IconButton icon={ArrowLeft} label="Retour" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
          <AppText variant="h2" style={{ flex: 1 }} numberOfLines={1}>
            {title}
          </AppText>
          {right}
        </View>
      ) : null}
      {scroll ? (
        <ScrollView contentContainerStyle={[styles.content, { paddingBottom: bottomPad }, contentStyle]} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, contentStyle]}>{children}</View>
      )}
      {footer ? (
        <SafeAreaView edges={['bottom']} style={[styles.footer, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
          {footer}
        </SafeAreaView>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingTop: 4, paddingBottom: 4 },
  content: { paddingHorizontal: 16, paddingTop: 12 },
  footer: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 12, borderTopWidth: 1 },
});
