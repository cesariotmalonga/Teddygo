import { useRouter } from 'expo-router';
import { Bell, ChevronRight, FileText, Gift, Globe, Moon, Repeat, Smartphone, Sun, User, type LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText, Avatar, Button, Card, Divider, Icon, Rating, Screen, Segmented, Tag } from '@/components/ui';
import { isBackendConfigured } from '@/lib/supabase';
import { ME } from '@/data/mock';
import { useAppState } from '@/state/AppState';
import { useAppTheme, type Appearance } from '@/theme/ThemeProvider';

/** Écran 10 : menu (profil, mode conducteur, préférences dont l'apparence). */
export default function MenuScreen() {
  const router = useRouter();
  const { colors, scheme, appearance, setAppearance } = useAppTheme();
  const { driverMode, setDriverMode } = useAppState();

  return (
    <Screen withTabBar contentStyle={{ paddingHorizontal: 20 }}>
      <AppText variant="h1">Menu</AppText>

      <Card style={{ marginTop: 14, padding: 16 }}>
        <View style={styles.row}>
          <Avatar name={ME.firstName} size={56} />
          <View style={{ flex: 1 }}>
            <AppText variant="h2">{ME.firstName}</AppText>
            <View style={[styles.row, { gap: 8, marginTop: 3 }]}>
              <Tag label={ME.level} tone="blue" />
              <Rating value={ME.rating} />
            </View>
          </View>
          <Icon icon={ChevronRight} size={20} color={colors.textMuted} />
        </View>
        <View style={[styles.stats, { borderTopColor: colors.border }]}>
          {[
            [String(ME.trips), 'trajets'],
            [`${ME.cancelRate} %`, 'annulation'],
            [String(ME.reviews), 'avis reçus'],
          ].map(([v, l], k) => (
            <View key={l} style={[styles.stat, k > 0 && { borderLeftWidth: 1, borderLeftColor: colors.border }]}>
              <AppText variant="price" style={{ fontSize: 17 }}>
                {v}
              </AppText>
              <AppText variant="xs">{l}</AppText>
            </View>
          ))}
        </View>
      </Card>

      <Button
        style={{ marginTop: 12 }}
        height={48}
        variant="dark"
        icon={Repeat}
        label={driverMode ? 'Passer en mode passager' : 'Passer en mode conducteur'}
        onPress={() => {
          setDriverMode(!driverMode);
          router.navigate(driverMode ? '/' : '/proposer');
        }}
      />

      <Section title="ESPACE PERSONNEL">
        <Row icon={User} label="Mon profil" />
        <Divider inset={50} />
        <Row icon={Smartphone} label="Paiement" right={<AppText variant="small">{ME.momoOperator}</AppText>} />
        <Divider inset={50} />
        <Row icon={FileText} label="Mes documents" right={<Tag label="1 à compléter" tone="warn" />} />
      </Section>

      <Section title="PRÉFÉRENCES">
        <Row icon={Bell} label="Notifications" onPress={() => router.push('/notifications')} />
        <Divider inset={50} />
        <Row icon={Globe} label="Langue" right={<AppText variant="small">Français</AppText>} />
        <Divider inset={50} />
        <View style={[styles.listRow, { height: 60 }]}>
          <Icon icon={scheme === 'dark' ? Moon : Sun} size={20} color={colors.textMuted} />
          <AppText style={{ flex: 1 }}>Apparence</AppText>
          <Segmented<Appearance>
            compact
            value={appearance}
            onChange={setAppearance}
            options={[
              { value: 'system', label: 'Système' },
              { value: 'light', label: 'Clair' },
              { value: 'dark', label: 'Sombre' },
            ]}
          />
        </View>
      </Section>

      <Section title="PROMOTIONS ET AIDE">
        <Row icon={Gift} label="Parrainer des amis" right={<Tag label="Bientôt" tone="green" />} />
      </Section>

      <AppText variant="xs" style={{ marginTop: 18, textAlign: 'center' }}>
        {isBackendConfigured ? 'Connecté au serveur TEDDYGO' : 'Version d’essai · données fictives, rien n’est enregistré'}
      </AppText>
    </Screen>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <AppText variant="xs" weight="bold" style={{ marginTop: 18, marginBottom: 8 }}>
        {title}
      </AppText>
      <Card>{children}</Card>
    </>
  );
}

function Row({ icon, label, right, onPress }: { icon: LucideIcon; label: string; right?: ReactNode; onPress?: () => void }) {
  const { colors } = useAppTheme();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.listRow, pressed && { opacity: 0.7 }]}>
      <Icon icon={icon} size={20} color={colors.textMuted} />
      <AppText style={{ flex: 1 }}>{label}</AppText>
      {right}
      <Icon icon={ChevronRight} size={18} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  stats: { flexDirection: 'row', marginTop: 14, paddingTop: 12, borderTopWidth: 1 },
  stat: { flex: 1, alignItems: 'center' },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 14, height: 52, paddingHorizontal: 16 },
});
