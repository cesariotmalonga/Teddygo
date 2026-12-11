import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Car, ChevronRight, CigaretteOff, Clock, Dog, Luggage, Share2, ShieldCheck, Zap } from 'lucide-react-native';
import { Pressable, ScrollView, Share, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText, Avatar, Button, Card, Divider, Icon, IconButton, Rating, Tag } from '@/components/ui';
import { roadDistanceKm } from '@/config/map';
import { commissionFor } from '@/config/pricing';
import { driverById, placeById, pointById } from '@/data/mock';
import { usePosition } from '@/features/location/PositionProvider';
import { AppMap } from '@/features/map/AppMap';
import { arrival } from '@/features/trips/TripCard';
import { distance, fcfa, hhmm, longDay } from '@/lib/format';
import { useAppState } from '@/state/AppState';
import { fontFamily } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

/** Écran 4 : détail du trajet avant réservation. */
export default function DetailTrajet() {
  const router = useRouter();
  const { colors } = useTheme();
  const { id, seats, bags } = useLocalSearchParams<{ id: string; seats?: string; bags?: string }>();
  const { trips, bookings, creditOf } = useAppState();
  const position = usePosition();
  const trip = trips.find((t) => t.id === id);
  const driver = trip && driverById(trip.driverId);
  const from = trip && pointById(trip.fromPointId);
  const to = trip && placeById(trip.toPlaceId);

  if (!trip || !driver || !from || !to) {
    return (
      <SafeAreaView style={{ flex: 1, padding: 20, backgroundColor: colors.background }}>
        <AppText variant="h2">Trajet introuvable</AppText>
        <Button style={{ marginTop: 16 }} label="Retour à l'accueil" onPress={() => router.replace('/')} />
      </SafeAreaView>
    );
  }

  const booking = bookings.find((b) => b.tripId === trip.id);
  const cashOk = creditOf(trip.driverId).available >= commissionFor(1);
  const payLabel = [cashOk && 'liquide', trip.mobileMoney && 'Mobile Money'].filter(Boolean).join(' ou ') || 'aucun paiement disponible';
  const walkKm = roadDistanceKm(position.coords, from.coords);
  const center: [number, number] = [(from.coords[0] + to.coords[0]) / 2, (from.coords[1] + to.coords[1]) / 2];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={styles.map}>
        <AppMap points={[from]} center={center} zoom={11.5} route={{ from: from.coords, to: to.coords }} hideLabels />
        <SafeAreaView edges={['top']} style={styles.mapButtons} pointerEvents="box-none">
          <IconButton icon={ArrowLeft} label="Retour" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
          <IconButton
            icon={Share2}
            label="Partager"
            onPress={() => Share.share({ message: `Trajet TEDDYGO ${hhmm(trip.departure)} : ${from.name} → ${to.name}, ${fcfa(trip.price)} par place.` }).catch(() => {})}
          />
        </SafeAreaView>
      </View>

      <ScrollView style={[styles.sheet, { backgroundColor: colors.background }]} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <View style={styles.rowBetween}>
          <AppText variant="h2">{longDay(trip.departure)}</AppText>
          <Tag icon={Clock} label={`${trip.durationMin} min`} />
        </View>

        <Card style={styles.card}>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <View style={{ alignItems: 'center', gap: 2, paddingTop: 4 }}>
              <View style={{ width: 12, height: 12, borderRadius: 6, borderWidth: 3, borderColor: colors.brandBlue }} />
              <View style={{ width: 2, height: 52, backgroundColor: colors.border }} />
              <View style={{ width: 12, height: 12, borderRadius: 3, backgroundColor: colors.primary }} />
            </View>
            <View style={{ flex: 1, gap: 16 }}>
              <View>
                <View style={styles.row}>
                  <AppText style={styles.time}>{hhmm(trip.departure)}</AppText>
                  <AppText variant="h3" style={{ fontSize: 15, flex: 1 }} numberOfLines={1}>
                    {from.name}
                  </AppText>
                </View>
                <AppText variant="xs" style={{ marginLeft: 62, marginTop: 3 }}>
                  {from.landmark ?? 'Point de rassemblement'} ·{' '}
                  <AppText variant="xs" tone="info" weight="bold">
                    {distance(walkKm)} de vous
                  </AppText>
                </AppText>
              </View>
              <View>
                <View style={styles.row}>
                  <AppText style={styles.time}>{hhmm(arrival(trip))}</AppText>
                  <AppText variant="h3" style={{ fontSize: 15, flex: 1 }} numberOfLines={1}>
                    {to.name}
                  </AppText>
                </View>
                <AppText variant="xs" style={{ marginLeft: 62, marginTop: 3 }}>
                  {to.detail}
                </AppText>
              </View>
            </View>
          </View>
        </Card>

        <Card style={styles.card} onPress={() => router.push(`/conducteur/${driver.id}`)}>
          <View style={styles.row}>
            <Avatar name={driver.name} size={52} />
            <View style={{ flex: 1 }}>
              <View style={[styles.row, { gap: 8 }]}>
                <AppText variant="h3">{driver.name}</AppText>
                <Rating value={driver.rating} />
              </View>
              <AppText variant="xs">
                Conducteur {driver.level.toLowerCase()} · {driver.trips} trajets · {driver.cancelRate} % d'annulation
              </AppText>
            </View>
            <Icon icon={ChevronRight} size={20} color={colors.textMuted} />
          </View>
          <View style={[styles.row, { gap: 6, marginTop: 10 }]}>
            <Icon icon={ShieldCheck} size={16} color={colors.green} />
            <AppText variant="small" tone="green" style={{ fontFamily: fontFamily.semibold }}>
              {driver.verified.includes('Carte grise') ? 'Identité, permis et voiture vérifiés' : 'Identité et permis vérifiés'}
            </AppText>
          </View>
          <Divider style={{ marginVertical: 12 }} />
          <View style={styles.row}>
            <Icon icon={Car} size={20} color={colors.textMuted} />
            <AppText variant="small" tone="default">
              {driver.car.model} {driver.car.color} · {driver.car.plate}
            </AppText>
          </View>
        </Card>

        <View style={styles.tags}>
          <Tag icon={Luggage} label={trip.luggage} />
          {trip.nonSmoking ? <Tag icon={CigaretteOff} label="Non-fumeur" /> : null}
          <Tag icon={Dog} label={trip.pets ? 'Animaux acceptés' : "Pas d'animaux"} />
          {trip.instant ? <Tag icon={Zap} label="Réservation instantanée" tone="green" /> : <Tag label="Sur accord du conducteur" tone="warn" />}
        </View>
      </ScrollView>

      <SafeAreaView edges={['bottom']} style={[styles.footer, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        <View style={{ flex: 1 }}>
          <AppText variant="amount">{fcfa(trip.price)}</AppText>
          <AppText variant="xs">par place · {payLabel}</AppText>
        </View>
        {booking ? (
          <Pressable onPress={() => router.navigate('/trajets')}>
            <Tag label={`Réservé · code ${booking.code}`} tone="green" height={36} />
          </Pressable>
        ) : (
          <Button
            style={{ width: 160 }}
            label={trip.seatsLeft ? 'Réserver' : 'Complet'}
            disabled={!trip.seatsLeft}
            onPress={() => router.push({ pathname: '/reserver/[id]', params: { id: trip.id, seats: seats ?? '1', bags: bags ?? '1' } })}
          />
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  map: { height: 262 },
  mapButtons: { position: 'absolute', top: 0, left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between' },
  sheet: { flex: 1, marginTop: -24, borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  card: { marginTop: 12, paddingHorizontal: 16, paddingVertical: 14 },
  time: { fontFamily: fontFamily.extrabold, fontSize: 16, width: 52 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12 },
  footer: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 14, paddingBottom: 14, borderTopWidth: 1 },
});
