import { Banknote, CircleCheck, Hourglass, Smartphone, Zap } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppText, Avatar, Card, Divider, Rating, RouteDots, Tag } from '@/components/ui';
import { driverById, placeById, pointById } from '@/data/mock';
import type { Booking, Trip } from '@/data/types';
import { hhmm, plural, relativeDay } from '@/lib/format';
import { commissionFor } from '@/config/pricing';
import { useAppState } from '@/state/AppState';
import { fontFamily } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

export function arrival(t: Trip) {
  return new Date(t.departure.getTime() + t.durationMin * 60_000);
}

/** Carte de trajet dans la liste des résultats (écran 3). */
export function TripCard({ trip, onPress }: { trip: Trip; onPress: () => void }) {
  const { creditOf } = useAppState();
  const driver = driverById(trip.driverId);
  const cashOk = creditOf(trip.driverId).available >= commissionFor(1);
  const from = pointById(trip.fromPointId);
  const to = placeById(trip.toPlaceId);
  if (!driver || !from || !to) return null;
  const full = trip.seatsLeft === 0;
  return (
    <Card onPress={full ? undefined : onPress} style={[styles.card, full && { opacity: 0.55 }]}>
      <View style={styles.top}>
        <View style={{ paddingTop: 4 }}>
          <RouteDots gap={22} />
        </View>
        <View style={{ flex: 1, gap: 12 }}>
          <View style={styles.line}>
            <AppText style={styles.time}>{hhmm(trip.departure)}</AppText>
            <AppText variant="label" numberOfLines={1} style={{ flex: 1 }}>
              {from.name}
            </AppText>
          </View>
          <View style={styles.line}>
            <AppText style={styles.time}>{hhmm(arrival(trip))}</AppText>
            <AppText variant="label" numberOfLines={1} style={{ flex: 1 }}>
              {to.name}
            </AppText>
          </View>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <AppText variant="price">{trip.price}</AppText>
          <AppText variant="xs">FCFA / place</AppText>
        </View>
      </View>
      <Divider style={{ marginVertical: 12 }} />
      <View style={styles.line}>
        <Avatar name={driver.name} size={36} />
        <View style={{ flex: 1 }}>
          <View style={[styles.line, { gap: 8 }]}>
            <AppText variant="label">{driver.name}</AppText>
            <Rating value={driver.rating} />
          </View>
          <AppText variant="xs" numberOfLines={1}>
            {driver.level} · {driver.car.model.split(' ').slice(-1)[0]} {driver.car.color}
          </AppText>
        </View>
        <AppText variant="xs" style={{ fontFamily: fontFamily.bold }} tone="default">
          {full ? 'Complet' : plural(trip.seatsLeft, 'place', 'places')}
        </AppText>
      </View>
      <View style={styles.tags}>
        {cashOk ? <Tag icon={Banknote} label="Liquide" /> : null}
        {trip.mobileMoney ? <Tag icon={Smartphone} label="Mobile Money" tone="blue" /> : null}
        {trip.instant ? <Tag icon={Zap} label="Instantanée" tone="green" /> : null}
        {trip.womenOnly ? <Tag label="Femmes uniquement" tone="warn" /> : null}
      </View>
    </Card>
  );
}

/** Carte « Mon prochain trajet » avec le code de prise en charge (accueil, onglet Trajets). */
export function BookingCard({ booking, trip, onPress }: { booking: Booking; trip: Trip; onPress?: () => void }) {
  const { colors } = useTheme();
  const driver = driverById(trip.driverId);
  const from = pointById(trip.fromPointId);
  const to = placeById(trip.toPlaceId);
  if (!driver || !from || !to) return null;
  const confirmed = booking.status === 'confirmed';
  return (
    <Card onPress={onPress} style={styles.card}>
      <View style={[styles.line, { justifyContent: 'space-between' }]}>
        {confirmed ? <Tag icon={CircleCheck} label="Confirmé" tone="green" /> : <Tag icon={Hourglass} label="En attente du conducteur" tone="warn" />}
        <AppText variant="small">
          {relativeDay(trip.departure)} · {hhmm(trip.departure)}
        </AppText>
      </View>
      <View style={[styles.line, { marginTop: 12 }]}>
        <RouteDots gap={18} />
        <View style={{ flex: 1, gap: 10 }}>
          <AppText variant="h3" style={{ fontSize: 15 }} numberOfLines={1}>
            {from.name}
          </AppText>
          <AppText variant="h3" style={{ fontSize: 15 }} numberOfLines={1}>
            {to.name}
          </AppText>
        </View>
        <View style={[styles.code, { backgroundColor: colors.surfaceMuted }]}>
          <AppText variant="xs">Code</AppText>
          <AppText style={styles.codeText}>{booking.code}</AppText>
        </View>
      </View>
      <Divider style={{ marginVertical: 12 }} />
      <View style={styles.line}>
        <Avatar name={driver.name} size={32} />
        <View style={{ flex: 1 }}>
          <AppText variant="label">{driver.name}</AppText>
          <AppText variant="xs" numberOfLines={1}>
            {driver.car.model.split(' ').slice(-1)[0]} {driver.car.color} · {driver.car.plate}
          </AppText>
        </View>
        <Rating value={driver.rating} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { paddingHorizontal: 16, paddingVertical: 14 },
  top: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  time: { fontFamily: fontFamily.extrabold, fontSize: 16, width: 52 },
  tags: { flexDirection: 'row', gap: 6, marginTop: 10, flexWrap: 'wrap' },
  code: { alignItems: 'center', borderRadius: 12, paddingVertical: 6, paddingHorizontal: 10 },
  codeText: { fontFamily: fontFamily.extrabold, fontSize: 18, letterSpacing: 2 },
});
