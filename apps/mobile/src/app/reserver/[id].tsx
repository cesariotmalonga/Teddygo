import { useLocalSearchParams, useRouter } from 'expo-router';
import { Banknote, Info, Minus, Plus, Smartphone } from 'lucide-react-native';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { AppText, Avatar, Button, Card, Chip, Divider, Icon, Radio, Screen } from '@/components/ui';
import { DEFAULT_COUNTRY } from '@/config/countries';
import { commissionFor } from '@/config/pricing';
import { ME, driverById, placeById, pointById } from '@/data/mock';
import type { PaymentChoice } from '@/data/types';
import { fcfa, hhmm, plural, relativeDay } from '@/lib/format';
import { InsufficientCreditError, useAppState } from '@/state/AppState';
import { fontFamily } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

/** Écran 6 : choix du paiement (liquide ou Mobile Money) et confirmation. Paiement SIMULÉ. */
export default function Reserver() {
  const router = useRouter();
  const { colors } = useTheme();
  const params = useLocalSearchParams<{ id: string; seats?: string; bags?: string }>();
  const { trips, book, creditOf } = useAppState();
  const trip = trips.find((t) => t.id === params.id);

  const [seats, setSeats] = useState(Math.min(Number(params.seats ?? 1), trip?.seatsLeft ?? 1));
  const [choice, setPayment] = useState<PaymentChoice>(trip?.mobileMoney ? 'mobile_money' : 'cash');
  const [operator, setOperator] = useState(DEFAULT_COUNTRY.mobileMoneyOperators[0]);
  const [phone, setPhone] = useState(ME.momoNumber);
  const [waiting, setWaiting] = useState(false);

  if (!trip) return <Screen title="Réservation"><AppText>Trajet introuvable.</AppText></Screen>;
  const driver = driverById(trip.driverId)!;
  const from = pointById(trip.fromPointId)!;
  const to = placeById(trip.toPlaceId)!;
  const bags = Number(params.bags ?? 1);
  const fee = commissionFor(seats);
  const total = seats * trip.price + fee;
  const phoneOk = phone.replace(/\D/g, '').length >= 8;
  // Le liquide n'est proposé que si le crédit commissions du chauffeur couvre les frais de ces places.
  const cashOk = creditOf(trip.driverId).available >= fee;
  const payment: PaymentChoice = choice === 'cash' && !cashOk && trip.mobileMoney ? 'mobile_money' : choice;
  const canPay = payment === 'cash' ? cashOk : trip.mobileMoney && phoneOk;

  const confirm = () => {
    const doBook = () => {
      let b;
      try {
        b = book({ tripId: trip.id, seats, bags, payment, operator: payment === 'mobile_money' ? operator : undefined, phone: payment === 'mobile_money' ? phone : undefined, total, fee, instant: trip.instant });
      } catch (e) {
        if (e instanceof InsufficientCreditError) setWaiting(false);
        return;
      }
      router.replace({ pathname: '/confirmation', params: { booking: b.id } });
    };
    if (payment === 'mobile_money') {
      // Simulation de la validation sur le téléphone (vrai prestataire branché plus tard).
      setWaiting(true);
      setTimeout(doBook, 1800);
    } else doBook();
  };

  return (
    <Screen
      title="Comment réglez-vous ?"
      footer={
        <View style={styles.row}>
          <Button variant="secondary" label="Retour" style={{ width: 110 }} onPress={() => router.back()} />
          <Button style={{ flex: 1 }} label={`Confirmer · ${fcfa(total)}`} disabled={waiting || !canPay} onPress={confirm} />
        </View>
      }>
      <Card style={[styles.row, { padding: 12, gap: 12 }]}>
        <Avatar name={driver.name} size={38} />
        <View style={{ flex: 1 }}>
          <AppText variant="label" numberOfLines={1}>
            {relativeDay(trip.departure)} {hhmm(trip.departure)} · {from.name.replace('Terminus de ', '')} → {to.name.split(' · ')[0]}
          </AppText>
          <AppText variant="xs">
            {driver.name} · {plural(seats, 'place', 'places')} · {bags ? plural(bags, 'bagage', 'bagages') : 'sans bagage'}
          </AppText>
        </View>
        <View style={styles.stepper}>
          <Pressable accessibilityLabel="Une place de moins" onPress={() => setSeats(Math.max(1, seats - 1))} style={[styles.stepBtn, { backgroundColor: colors.surfaceMuted }]}>
            <Icon icon={Minus} size={16} color={colors.text} />
          </Pressable>
          <AppText style={{ fontFamily: fontFamily.extrabold, fontSize: 16 }}>{seats}</AppText>
          <Pressable accessibilityLabel="Une place de plus" onPress={() => setSeats(Math.min(trip.seatsLeft, seats + 1))} style={[styles.stepBtn, { backgroundColor: colors.primary }]}>
            <Icon icon={Plus} size={16} color={colors.onPrimary} />
          </Pressable>
        </View>
      </Card>

      <AppText variant="h3" style={{ marginTop: 20 }}>
        Moyen de paiement
      </AppText>
      <Card style={{ marginTop: 10, overflow: 'hidden' }}>
        <Pressable
          accessibilityRole="radio"
          accessibilityState={{ checked: payment === 'cash', disabled: !cashOk }}
          disabled={!cashOk}
          onPress={() => setPayment('cash')}
          style={[styles.method, payment === 'cash' && { backgroundColor: colors.greenBg }, !cashOk && { opacity: 0.5 }]}>
          <View style={[styles.methodIcon, { backgroundColor: payment === 'cash' ? colors.surface : colors.surfaceMuted }]}>
            <Icon icon={Banknote} size={20} color={colors.text} />
          </View>
          <View style={{ flex: 1 }}>
            <AppText style={styles.methodTitle}>Liquide</AppText>
            <AppText variant="xs">
              {cashOk ? `${fcfa(total)} à remettre au conducteur à l'arrivée` : 'Indisponible : le conducteur doit recharger son crédit TEDDYGO'}
            </AppText>
          </View>
          <Radio on={payment === 'cash'} />
        </Pressable>
        <Divider />
        <View style={payment === 'mobile_money' && { backgroundColor: colors.greenBg }}>
          <Pressable
            accessibilityRole="radio"
            accessibilityState={{ checked: payment === 'mobile_money', disabled: !trip.mobileMoney }}
            disabled={!trip.mobileMoney}
            onPress={() => setPayment('mobile_money')}
            style={[styles.method, !trip.mobileMoney && { opacity: 0.5 }]}>
            <View style={[styles.methodIcon, { backgroundColor: payment === 'mobile_money' ? colors.surface : colors.surfaceMuted }]}>
              <Icon icon={Smartphone} size={20} color={colors.info} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText style={styles.methodTitle}>Mobile Money</AppText>
              <AppText variant="xs" tone={payment === 'mobile_money' ? 'default' : 'muted'}>
                {trip.mobileMoney ? 'Validé sur votre téléphone' : "Ce conducteur n'accepte que le liquide"}
              </AppText>
            </View>
            <Radio on={payment === 'mobile_money'} />
          </Pressable>
          {payment === 'mobile_money' ? (
            <View style={{ paddingHorizontal: 16, paddingBottom: 14 }}>
              <View style={[styles.row, { gap: 8, flexWrap: 'wrap' }]}>
                {DEFAULT_COUNTRY.mobileMoneyOperators.map((o) => (
                  <Chip key={o} label={o} height={32} on={o === operator} onPress={() => setOperator(o)} />
                ))}
              </View>
              <View style={[styles.phone, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <AppText variant="small" tone="default" weight="bold">
                  {DEFAULT_COUNTRY.phonePrefix}
                </AppText>
                <View style={{ width: 1, height: 22, backgroundColor: colors.border }} />
                <TextInput
                  value={phone}
                  onChangeText={setPhone}
                  keyboardType="phone-pad"
                  placeholder="Numéro Mobile Money"
                  placeholderTextColor={colors.textMuted}
                  style={{ flex: 1, fontSize: 16, color: colors.text, height: 46 }}
                  accessibilityLabel="Numéro Mobile Money"
                />
              </View>
            </View>
          ) : null}
        </View>
      </Card>

      {!cashOk && !trip.mobileMoney ? (
        <View style={[styles.info, { backgroundColor: colors.warnBg }]}>
          <Icon icon={Info} size={18} color={colors.warn} />
          <AppText variant="small" tone="warn" style={{ flex: 1 }}>
            Ce trajet ne peut pas être réservé pour l'instant. Essayez avec moins de places ou choisissez un autre trajet.
          </AppText>
        </View>
      ) : null}

      {payment === 'mobile_money' ? (
        <View style={[styles.info, { backgroundColor: colors.infoBg }]}>
          <Icon icon={Info} size={18} color={colors.info} />
          <AppText variant="small" tone="info" style={{ flex: 1 }}>
            Vous recevrez une demande de validation sur ce numéro. Rien n'est débité si le conducteur refuse.
          </AppText>
        </View>
      ) : null}

      <Card style={{ marginTop: 14, paddingHorizontal: 16, paddingVertical: 12 }}>
        <View style={styles.line}>
          <AppText variant="small">
            {plural(seats, 'place', 'places')} × {fcfa(trip.price)}
          </AppText>
          <AppText variant="small" tone="default">
            {fcfa(seats * trip.price)}
          </AppText>
        </View>
        {fee ? (
          <View style={styles.line}>
            <AppText variant="small">Frais de réservation ({plural(seats, 'place', 'places')})</AppText>
            <AppText variant="small" tone="default">
              {fcfa(fee)}
            </AppText>
          </View>
        ) : null}
        <Divider style={{ marginVertical: 6 }} />
        <View style={[styles.line, { height: 32 }]}>
          <AppText variant="h3">{payment === 'cash' ? 'Total à remettre' : 'Total'}</AppText>
          <AppText style={{ fontFamily: fontFamily.extrabold, fontSize: 20 }}>{fcfa(total)}</AppText>
        </View>
      </Card>

      {waiting ? (
        <Card style={[styles.row, { marginTop: 14, padding: 14 }]}>
          <ActivityIndicator color={colors.green} />
          <AppText variant="small" tone="default" style={{ flex: 1 }}>
            Validez la demande {operator} sur votre téléphone… (simulation)
          </AppText>
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stepBtn: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  method: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14 },
  methodIcon: { width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  methodTitle: { fontFamily: fontFamily.bold, fontSize: 15 },
  phone: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10, height: 48, borderRadius: 12, borderWidth: 1, paddingHorizontal: 14 },
  info: { flexDirection: 'row', gap: 10, marginTop: 12, padding: 12, borderRadius: 12, alignItems: 'flex-start' },
  line: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', height: 26 },
});
