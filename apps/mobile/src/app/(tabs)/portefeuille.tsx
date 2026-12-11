import { ArrowDownToLine, Banknote, Car, CircleHelp, Lock, Plus, ReceiptText, RotateCcw, ShieldCheck, Undo2 } from 'lucide-react-native';
import { useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, StyleSheet, View } from 'react-native';

import { AppText, Button, Card, Chip, Divider, Icon, IconButton, Screen, Segmented } from '@/components/ui';
import { DEFAULT_COUNTRY } from '@/config/countries';
import { bookingFee, CREDIT_TOPUP_OPTIONS } from '@/config/pricing';
import { ME_DRIVER_ID, WALLET } from '@/data/mock';
import type { WalletTx } from '@/data/types';
import { fcfa, formatNumber, monthName, plural } from '@/lib/format';
import { useAppState } from '@/state/AppState';
import { brand, fontFamily } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

/** Places d'une voiture pleine : en dessous, on invite le chauffeur à recharger. */
const LOW_CREDIT_SEATS = 4;

/** Écran 8 : portefeuille du chauffeur, avec gains retirables et crédit commissions prépayé. */
export default function Portefeuille() {
  const { colors } = useTheme();
  const { earnings, ledger, creditOf, topUpCredit, withdrawEarnings } = useAppState();
  const [tab, setTab] = useState<'earnings' | 'credit'>('earnings');
  const [topUpOpen, setTopUpOpen] = useState(false);
  const [amount, setAmount] = useState(CREDIT_TOPUP_OPTIONS[0]);
  const [source, setSource] = useState<'mobile_money' | 'earnings'>('mobile_money');
  const [paying, setPaying] = useState(false);

  const credit = creditOf(ME_DRIVER_ID);
  const fee = bookingFee('urban');
  const seatsCovered = Math.floor(credit.available / fee);
  const low = seatsCovered < LOW_CREDIT_SEATS;
  const list = ledger.filter((t) => (t.account ?? 'earnings') === tab);

  // Sur le web (et dans un cadre de navigateur), window.alert peut être bloqué : on affiche un encart dans la page.
  const [notice, setNotice] = useState<{ title: string; msg: string } | null>(null);
  const info = (title: string, msg: string) => (Platform.OS === 'web' ? setNotice({ title, msg }) : Alert.alert(title, msg));

  const withdraw = () => {
    const sent = withdrawEarnings();
    if (!sent) return info('Rien à retirer', 'Vos gains sont à zéro.');
    info('Retrait demandé (simulation)', `${fcfa(sent)} vers ${WALLET.payoutTo}. Aucun argent réel ne bouge tant que le paiement n’est pas branché.`);
  };

  const confirmTopUp = () => {
    if (source === 'earnings') {
      topUpCredit(amount, 'earnings');
      setTopUpOpen(false);
      return;
    }
    // Simulation de la validation Mobile Money sur le téléphone du chauffeur.
    setPaying(true);
    setTimeout(() => {
      topUpCredit(amount, 'mobile_money', DEFAULT_COUNTRY.mobileMoneyOperators[0]);
      setPaying(false);
      setTopUpOpen(false);
    }, 1500);
  };

  return (
    <Screen withTabBar contentStyle={{ paddingHorizontal: 20 }}>
      <View style={styles.rowBetween}>
        <AppText variant="h1">Portefeuille</AppText>
        <IconButton
          icon={CircleHelp}
          label="Aide"
          onPress={() =>
            info(
              'Comment ça marche ?',
              `Gains : l’argent des passagers qui paient en Mobile Money, versé après le trajet. Vous le retirez quand vous voulez.\n\nCrédit commissions : quand un passager paie en liquide, il vous remet tout, frais compris. Les frais TEDDYGO (${fcfa(fee)} par place) sont alors pris sur ce crédit. Sans crédit, vos trajets restent réservables en Mobile Money.`,
            )
          }
        />
      </View>

      {notice ? (
        <Card style={{ marginTop: 12, padding: 14, gap: 4 }} onPress={() => setNotice(null)}>
          <AppText variant="label">{notice.title}</AppText>
          <AppText variant="small" tone="default">
            {notice.msg}
          </AppText>
          <AppText variant="xs" tone="green" weight="bold" style={{ marginTop: 4 }}>
            Fermer
          </AppText>
        </Card>
      ) : null}

      <View style={[styles.balance, { backgroundColor: brand.green }]}>
        <AppText style={[styles.balanceLabel, { color: brand.ink }]}>Gains disponibles</AppText>
        <AppText style={[styles.balanceValue, { color: brand.ink }]}>
          {formatNumber(earnings)} <AppText style={{ fontFamily: fontFamily.extrabold, fontSize: 20, color: brand.ink }}>FCFA</AppText>
        </AppText>
        <View style={[styles.rowBetween, { marginTop: 16 }]}>
          <AppText style={{ fontFamily: fontFamily.semibold, fontSize: 13, color: brand.ink, flex: 1 }}>Retrait vers {WALLET.payoutTo}</AppText>
          <Pressable accessibilityRole="button" onPress={withdraw} style={({ pressed }) => [styles.withdraw, pressed && { opacity: 0.8 }]}>
            <Icon icon={ArrowDownToLine} size={16} color={brand.green} />
            <AppText style={{ fontFamily: fontFamily.bold, fontSize: 15, color: brand.green }}>Retirer</AppText>
          </Pressable>
        </View>
      </View>

      <Card style={[styles.credit, low && { borderColor: colors.warn }]}>
        <View style={styles.rowBetween}>
          <View style={{ flex: 1 }}>
            <AppText variant="xs">Crédit commissions</AppText>
            <AppText style={styles.creditValue}>{fcfa(credit.available)}</AppText>
          </View>
          <Button height={40} icon={Plus} label="Recharger" onPress={() => setTopUpOpen(!topUpOpen)} style={{ paddingHorizontal: 16 }} />
        </View>
        <View style={[styles.row, { marginTop: 8, gap: 6 }]}>
          <Icon icon={Banknote} size={15} color={low ? colors.warn : colors.green} />
          <AppText variant="small" tone={low ? 'warn' : 'green'} weight="bold" style={{ flex: 1 }}>
            {seatsCovered > 0 ? `Couvre encore ${plural(seatsCovered, 'place', 'places')} payée${seatsCovered > 1 ? 's' : ''} en liquide` : 'Plus de réservations en liquide : rechargez'}
          </AppText>
        </View>
        {credit.held > 0 ? (
          <View style={[styles.row, { marginTop: 4, gap: 6 }]}>
            <Icon icon={Lock} size={14} color={colors.textMuted} />
            <AppText variant="xs">{fcfa(credit.held)} réservés pour vos prochaines places en liquide</AppText>
          </View>
        ) : null}

        {topUpOpen ? (
          <View style={{ marginTop: 12, gap: 10 }}>
            <Divider />
            <AppText variant="label">Montant</AppText>
            <View style={[styles.row, { gap: 8 }]}>
              {CREDIT_TOPUP_OPTIONS.map((a) => (
                <Chip key={a} label={fcfa(a)} on={a === amount} onPress={() => setAmount(a)} />
              ))}
            </View>
            <AppText variant="label">Payer avec</AppText>
            <View style={[styles.row, { gap: 8, flexWrap: 'wrap' }]}>
              <Chip label={`${DEFAULT_COUNTRY.mobileMoneyOperators[0]} ··· 56`} on={source === 'mobile_money'} onPress={() => setSource('mobile_money')} />
              <Chip label={`Mes gains (${fcfa(earnings)})`} on={source === 'earnings'} onPress={() => setSource('earnings')} />
            </View>
            <AppText variant="xs">
              = {plural(Math.floor(amount / fee), 'place', 'places')} en liquide. Le crédit sert seulement aux frais TEDDYGO et ne se retire pas.
            </AppText>
            {paying ? (
              <View style={[styles.row, { gap: 10 }]}>
                <ActivityIndicator color={colors.green} />
                <AppText variant="small" tone="default">
                  Validez la demande sur votre téléphone… (simulation)
                </AppText>
              </View>
            ) : (
              <Button label={`Recharger ${fcfa(amount)}`} disabled={source === 'earnings' && amount > earnings} onPress={confirmTopUp} />
            )}
          </View>
        ) : null}
      </Card>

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
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { value: 'earnings', label: 'Gains' },
            { value: 'credit', label: 'Crédit commissions' },
          ]}
        />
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
      {tab === 'credit' ? (
        <View style={[styles.row, { marginTop: 12, gap: 8 }]}>
          <Icon icon={ShieldCheck} size={16} color={colors.textMuted} />
          <AppText variant="xs" style={{ flex: 1 }}>
            Les frais d’une place en liquide sont réservés à la réservation, prélevés quand le passager monte (code saisi) et rendus si la réservation est annulée.
          </AppText>
        </View>
      ) : null}
    </Screen>
  );
}

function TxRow({ tx }: { tx: WalletTx }) {
  const { colors } = useTheme();
  const look = {
    trip_momo: [Car, colors.greenBg, colors.green],
    trip_cash: [Banknote, colors.surfaceMuted, colors.textMuted],
    withdrawal: [ArrowDownToLine, colors.infoBg, colors.info],
    topup: [Plus, colors.greenBg, colors.green],
    commission: [ReceiptText, colors.surfaceMuted, colors.textMuted],
    commission_hold: [Lock, colors.warnBg, colors.warn],
    commission_release: [Undo2, colors.infoBg, colors.info],
  } as const;
  const [icon, bg, fg] = look[tx.kind] ?? [RotateCcw, colors.surfaceMuted, colors.textMuted];
  const positive = tx.amount > 0 && tx.kind !== 'trip_cash';
  const sign = tx.amount < 0 ? '− ' : positive ? '+ ' : '';
  return (
    <View style={[styles.row, { height: 62, gap: 12 }]}>
      <View style={[styles.txIcon, { backgroundColor: bg }]}>
        <Icon icon={icon} size={19} color={fg} />
      </View>
      <View style={{ flex: 1 }}>
        <AppText style={{ fontFamily: fontFamily.bold, fontSize: 15 }} numberOfLines={1}>
          {tx.title}
        </AppText>
        <AppText variant="xs" numberOfLines={1}>
          {tx.subtitle}
        </AppText>
      </View>
      <AppText style={{ fontFamily: fontFamily.extrabold, fontSize: 15, color: positive ? colors.green : colors.text }}>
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
  credit: { marginTop: 12, padding: 16 },
  creditValue: { fontFamily: fontFamily.extrabold, fontSize: 22, marginTop: 2 },
  stat: { flex: 1, paddingHorizontal: 14, paddingVertical: 12 },
  statValue: { fontFamily: fontFamily.extrabold, fontSize: 17, marginTop: 2 },
  txIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
