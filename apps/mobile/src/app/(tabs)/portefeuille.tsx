import { ArrowDownToLine, Banknote, Car, CircleHelp } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, View } from 'react-native';

import { AppText, Card, Divider, Icon, IconButton, Screen, Segmented } from '@/components/ui';
import { WALLET } from '@/data/mock';
import type { WalletTx } from '@/data/types';
import { fcfa, formatNumber, monthName } from '@/lib/format';
import { brand, fontFamily } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

/** Écran 8 : portefeuille du conducteur (montants fictifs). */
export default function Portefeuille() {
  const { colors } = useTheme();
  const [tab, setTab] = useState<'pending' | 'history'>('history');
  const [balance, setBalance] = useState(WALLET.balance);
  const list: WalletTx[] = tab === 'history' ? WALLET.history : WALLET.pendingTx;

  const info = (title: string, msg: string) => (Platform.OS === 'web' ? window.alert(`${title}\n\n${msg}`) : Alert.alert(title, msg));

  const withdraw = () => {
    if (!balance) return info('Rien à retirer', 'Votre solde est à zéro.');
    setBalance(0);
    info('Retrait demandé (simulation)', `${fcfa(balance)} vers ${WALLET.payoutTo}. Aucun argent réel ne bouge tant que le paiement n’est pas branché.`);
  };

  return (
    <Screen withTabBar contentStyle={{ paddingHorizontal: 20 }}>
      <View style={styles.rowBetween}>
        <AppText variant="h1">Portefeuille</AppText>
        <IconButton icon={CircleHelp} label="Aide" onPress={() => info('Comment ça marche ?', 'Les paiements Mobile Money des passagers arrivent ici après le trajet. Le liquide est reçu directement en main propre.')} />
      </View>

      <View style={[styles.balance, { backgroundColor: brand.green }]}>
        <AppText style={[styles.balanceLabel, { color: brand.ink }]}>Solde disponible</AppText>
        <AppText style={[styles.balanceValue, { color: brand.ink }]}>
          {formatNumber(balance)} <AppText style={{ fontFamily: fontFamily.extrabold, fontSize: 20, color: brand.ink }}>FCFA</AppText>
        </AppText>
        <View style={[styles.rowBetween, { marginTop: 16 }]}>
          <AppText style={{ fontFamily: fontFamily.semibold, fontSize: 13, color: brand.ink, flex: 1 }}>Retrait vers {WALLET.payoutTo}</AppText>
          <Pressable accessibilityRole="button" onPress={withdraw} style={({ pressed }) => [styles.withdraw, pressed && { opacity: 0.8 }]}>
            <Icon icon={ArrowDownToLine} size={16} color={brand.green} />
            <AppText style={{ fontFamily: fontFamily.bold, fontSize: 15, color: brand.green }}>Retirer</AppText>
          </Pressable>
        </View>
      </View>

      <View style={[styles.row, { marginTop: 12 }]}>
        <Card style={styles.stat}>
          <AppText variant="xs">En attente</AppText>
          <AppText style={styles.statValue}>{fcfa(WALLET.pending)}</AppText>
        </Card>
        <Card style={styles.stat}>
          <AppText variant="xs">Gagné en {monthName(new Date())}</AppText>
          <AppText style={styles.statValue}>{fcfa(WALLET.earnedThisMonth)}</AppText>
        </Card>
      </View>

      <View style={{ marginTop: 18 }}>
        <Segmented value={tab} onChange={setTab} options={[{ value: 'pending', label: 'En attente' }, { value: 'history', label: 'Historique' }]} />
      </View>

      {(['today', 'yesterday'] as const).map((day) => {
        const items = list.filter((t) => t.day === day);
        if (!items.length) return null;
        return (
          <View key={day}>
            <AppText variant="xs" weight="bold" style={{ marginTop: 14 }}>
              {day === 'today' ? "AUJOURD'HUI" : 'HIER'}
            </AppText>
            {items.map((t, i) => (
              <View key={t.id}>
                {i ? <Divider inset={52} /> : null}
                <TxRow tx={t} />
              </View>
            ))}
          </View>
        );
      })}
    </Screen>
  );
}

function TxRow({ tx }: { tx: WalletTx }) {
  const { colors } = useTheme();
  const [icon, bg, fg] =
    tx.kind === 'trip_momo' ? ([Car, colors.greenBg, colors.green] as const) : tx.kind === 'trip_cash' ? ([Banknote, colors.surfaceMuted, colors.textMuted] as const) : ([ArrowDownToLine, colors.infoBg, colors.info] as const);
  const amountColor = tx.kind === 'trip_momo' ? colors.green : colors.text;
  const sign = tx.amount < 0 ? '− ' : tx.kind === 'trip_momo' ? '+ ' : '';
  return (
    <View style={[styles.row, { height: 62, gap: 12 }]}>
      <View style={[styles.txIcon, { backgroundColor: bg }]}>
        <Icon icon={icon} size={19} color={fg} />
      </View>
      <View style={{ flex: 1 }}>
        <AppText style={{ fontFamily: fontFamily.bold, fontSize: 15 }}>{tx.title}</AppText>
        <AppText variant="xs" numberOfLines={1}>
          {tx.subtitle}
        </AppText>
      </View>
      <AppText style={{ fontFamily: fontFamily.extrabold, fontSize: 15, color: amountColor }}>
        {sign}
        {formatNumber(Math.abs(tx.amount))}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  balance: { marginTop: 16, borderRadius: 22, padding: 20 },
  balanceLabel: { fontFamily: fontFamily.semibold, fontSize: 13, opacity: 0.8 },
  balanceValue: { fontFamily: fontFamily.extrabold, fontSize: 36, marginTop: 4, letterSpacing: -0.5 },
  withdraw: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 40, paddingHorizontal: 18, borderRadius: 20, backgroundColor: brand.ink },
  stat: { flex: 1, paddingHorizontal: 14, paddingVertical: 12 },
  statValue: { fontFamily: fontFamily.extrabold, fontSize: 17, marginTop: 2 },
  txIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
