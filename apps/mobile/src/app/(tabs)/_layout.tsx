import { Tabs, type BottomTabBarProps } from 'expo-router/js-tabs';
import { Car, CirclePlus, House, Menu, Wallet, type LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText, Icon } from '@/components/ui';
import { fontFamily } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

const TABS: Record<string, { label: string; icon: LucideIcon }> = {
  index: { label: 'Accueil', icon: House },
  trajets: { label: 'Trajets', icon: Car },
  proposer: { label: 'Proposer', icon: CirclePlus },
  portefeuille: { label: 'Portefeuille', icon: Wallet },
  menu: { label: 'Menu', icon: Menu },
};

/** Barre d'onglets flottante, arrondie, comme sur les maquettes. */
function FloatingTabBar({ state, navigateToTab }: BottomTabBarProps) {
  const { colors, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.bar,
        { bottom: Math.max(insets.bottom, 12), backgroundColor: colors.surface, borderColor: colors.border },
        scheme === 'light' ? styles.shadowLight : styles.shadowDark,
      ]}>
      {state.routes.map((route, i) => {
        const tab = TABS[route.name];
        if (!tab) return null;
        const focused = state.index === i;
        const color = focused ? colors.green : colors.textMuted;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={tab.label}
            onPress={() => {
              if (!focused) navigateToTab(route.key);
            }}
            style={[styles.tab, focused && { backgroundColor: colors.greenBg }]}>
            <Icon icon={tab.icon} size={22} color={color} filled={focused} />
            <AppText style={[styles.label, { color }]} numberOfLines={1}>
              {tab.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <FloatingTabBar {...props} />}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="trajets" />
      <Tabs.Screen name="proposer" />
      <Tabs.Screen name="portefeuille" />
      <Tabs.Screen name="menu" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: { position: 'absolute', left: 14, right: 14, height: 70, borderRadius: 35, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingHorizontal: 6 },
  shadowLight: { shadowColor: '#143219', shadowOpacity: 0.12, shadowRadius: 20, shadowOffset: { width: 0, height: 6 }, elevation: 8 },
  shadowDark: { shadowColor: '#000', shadowOpacity: 0.45, shadowRadius: 20, shadowOffset: { width: 0, height: 6 }, elevation: 8 },
  tab: { alignItems: 'center', gap: 3, paddingVertical: 7, borderRadius: 24, flex: 1, maxWidth: 76 },
  label: { fontFamily: fontFamily.semibold, fontSize: 11 },
});
