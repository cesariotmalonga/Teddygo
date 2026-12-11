import { Bell, CircleCheck, Wallet } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppText, Card, Divider, Icon, Screen } from '@/components/ui';
import { useTheme } from '@/theme/useTheme';

const ITEMS = [
  { id: 'n1', icon: CircleCheck, title: 'Réservation confirmée', text: 'Koffi A. vous attend demain à 06:30 au Terminus de Godomey.', when: 'Il y a 1 h' },
  { id: 'n2', icon: Bell, title: 'Rappel', text: 'Pensez à donner votre code au conducteur.', when: 'Il y a 1 h' },
  { id: 'n3', icon: Wallet, title: 'Bienvenue sur TEDDYGO', text: 'Le liquide et le Mobile Money sont acceptés.', when: 'Hier' },
];

/** Notifications (fictives). */
export default function Notifications() {
  const { colors } = useTheme();
  return (
    <Screen title="Notifications">
      <Card>
        {ITEMS.map((n, i) => (
          <View key={n.id}>
            {i ? <Divider inset={60} /> : null}
            <View style={styles.row}>
              <View style={[styles.icon, { backgroundColor: colors.greenBg }]}>
                <Icon icon={n.icon} size={19} color={colors.green} />
              </View>
              <View style={{ flex: 1 }}>
                <AppText variant="label">{n.title}</AppText>
                <AppText variant="small" tone="default">
                  {n.text}
                </AppText>
                <AppText variant="xs" style={{ marginTop: 2 }}>
                  {n.when}
                </AppText>
              </View>
            </View>
          </View>
        ))}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12, padding: 14 },
  icon: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
});
