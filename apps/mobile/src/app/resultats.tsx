import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Clock, SlidersHorizontal, Zap } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText, Button, Card, Chip, Icon, IconButton, Screen } from '@/components/ui';
import { haversineKm } from '@/config/map';
import { destinationById } from '@/data/destinations';
import { placeById } from '@/data/mock';
import { usePosition } from '@/features/location/PositionProvider';
import { sortByDistance } from '@/features/meeting-points/nearby';
import { POINT_ICON } from '@/features/meeting-points/pointIcon';
import { TripCard } from '@/features/trips/TripCard';
import { dayDiff, distance, plural, relativeDay, walkMinutes } from '@/lib/format';
import { useAppState } from '@/state/AppState';
import { useTheme } from '@/theme/useTheme';

/** Une destination « correspond » si l'arrivée du trajet est à moins de 1,5 km. */
const MATCH_KM = 1.5;

/** Écran 3 : trajets groupés par point de départ, du plus proche au plus loin. */
export default function Resultats() {
  const router = useRouter();
  const { colors } = useTheme();
  const params = useLocalSearchParams<{ to?: string; from?: string; day?: string; time?: string; seats?: string; bags?: string }>();
  const position = usePosition();
  const { trips } = useAppState();
  const dest = destinationById(params.to);
  const seats = Number(params.seats ?? 1);
  const bags = Number(params.bags ?? 0);
  const wantedDay = params.day === 'today' ? 0 : 1;

  const [early, setEarly] = useState(false);
  const [instant, setInstant] = useState(false);
  const [women, setWomen] = useState(false);

  const { groups, exact } = useMemo(() => {
    const dayTrips = trips.filter((t) => dayDiff(t.departure) === wantedDay && t.departure.getTime() > Date.now());
    const toDest = dest
      ? dayTrips.filter((t) => {
          const place = placeById(t.toPlaceId);
          return place && haversineKm(place.coords, dest.coords) <= MATCH_KM;
        })
      : dayTrips;
    const isExact = toDest.length > 0;
    const pool = (isExact ? toDest : dayTrips).filter(
      (t) =>
        t.seatsLeft >= seats &&
        (!early || t.departure.getHours() * 60 + t.departure.getMinutes() <= 7 * 60 + 30) &&
        (!instant || t.instant) &&
        (!women || t.womenOnly),
    );
    const points = sortByDistance(position.coords);
    // Le point choisi dans la recherche passe en premier.
    if (params.from) points.sort((a, b) => (a.id === params.from ? -1 : b.id === params.from ? 1 : 0));
    const g = points
      .map((p) => ({ point: p, trips: pool.filter((t) => t.fromPointId === p.id).sort((a, b) => a.departure.getTime() - b.departure.getTime()) }))
      .filter((x) => x.trips.length);
    return { groups: g, exact: isExact };
  }, [trips, dest, wantedDay, seats, early, instant, women, position.coords, params.from]);

  const dayLabel = (() => {
    const d = new Date();
    d.setDate(d.getDate() + wantedDay);
    return relativeDay(d);
  })();

  return (
    <Screen>
      <View style={styles.header}>
        <IconButton icon={ArrowLeft} label="Retour" onPress={() => router.back()} />
        <View style={{ flex: 1 }}>
          <AppText variant="h3" numberOfLines={1}>
            {position.isReal ? 'Ma position' : 'Fidjrossè'} → {dest?.name ?? 'Partout'}
          </AppText>
          <AppText variant="small">
            {dayLabel} · {plural(seats, 'adulte', 'adultes')} · {bags ? plural(bags, 'bagage', 'bagages') : 'sans bagage'}
          </AppText>
        </View>
        <IconButton icon={SlidersHorizontal} label="Modifier la recherche" onPress={() => router.back()} />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} style={{ marginTop: 14 }}>
        <Chip icon={Clock} label="Avant 07:30" on={early} onPress={() => setEarly(!early)} />
        <Chip icon={Zap} label="Instantanée" on={instant} onPress={() => setInstant(!instant)} />
        <Chip label="Femmes uniquement" on={women} onPress={() => setWomen(!women)} />
      </ScrollView>

      {!exact && dest ? (
        <Card style={[styles.notice, { backgroundColor: colors.warnBg, borderColor: colors.warnBg }]}>
          <AppText variant="small" tone="warn">
            Aucun trajet direct vers {dest.name} {dayLabel.toLowerCase()}. Voici les autres trajets au départ des points proches.
          </AppText>
        </Card>
      ) : null}

      {groups.length === 0 ? (
        <Card style={{ padding: 16, marginTop: 18, gap: 12 }}>
          <AppText variant="h3">Aucun trajet trouvé</AppText>
          <AppText variant="small">
            {wantedDay === 0 ? "Les trajets d'exemple ont lieu demain." : 'Essayez de retirer un filtre.'}
          </AppText>
          {wantedDay === 0 ? (
            <Button label="Voir les trajets de demain" onPress={() => router.setParams({ day: 'tomorrow' })} />
          ) : null}
        </Card>
      ) : null}

      {groups.map(({ point, trips: list }) => (
        <View key={point.id} style={{ marginTop: 18 }}>
          <View style={styles.group}>
            <Icon icon={POINT_ICON[point.type]} size={18} color={colors.brandBlue} />
            <AppText variant="label" numberOfLines={1} style={{ flexShrink: 1 }}>
              {point.name}
            </AppText>
            <AppText variant="xs" numberOfLines={1}>
              · {distance(point.km)} · {walkMinutes(point.km)} min à pied
            </AppText>
          </View>
          {list.map((t) => (
            <View key={t.id} style={{ marginTop: 10 }}>
              <TripCard trip={t} onPress={() => router.push({ pathname: '/trajet/[id]', params: { id: t.id, seats: String(seats), bags: String(bags) } })} />
            </View>
          ))}
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  group: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  notice: { marginTop: 14, padding: 12 },
});
