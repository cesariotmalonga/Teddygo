import { useRouter } from 'expo-router';
import { Bell, Briefcase, House, LocateFixed, Map as MapIcon, Plus, Search } from 'lucide-react-native';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Logo } from '@/components/Logo';
import { AppText, Avatar, Card, Chip, Divider, Icon, IconButton, Screen } from '@/components/ui';
import { DEFAULT_CITY } from '@/config/countries';
import { DEPARTURES_TODAY, ME } from '@/data/mock';
import { usePosition } from '@/features/location/PositionProvider';
import { sortByDistance } from '@/features/meeting-points/nearby';
import { POINT_ICON } from '@/features/meeting-points/pointIcon';
import { BookingCard } from '@/features/trips/TripCard';
import { distance, fullDate } from '@/lib/format';
import { useAppState } from '@/state/AppState';
import { useTheme } from '@/theme/useTheme';

export default function Accueil() {
  const router = useRouter();
  const { colors } = useTheme();
  const position = usePosition();
  const { bookings, trips } = useAppState();

  const nearby = useMemo(() => sortByDistance(position.coords).slice(0, 4), [position.coords]);
  const next = useMemo(() => {
    const list = bookings
      .map((b) => ({ b, t: trips.find((t) => t.id === b.tripId) }))
      .filter((x): x is { b: (typeof bookings)[number]; t: (typeof trips)[number] } => !!x.t && x.t.departure.getTime() > Date.now())
      .sort((a, z) => a.t.departure.getTime() - z.t.departure.getTime());
    return list[0];
  }, [bookings, trips]);

  return (
    <Screen withTabBar contentStyle={{ paddingHorizontal: 20 }}>
      <View style={styles.rowBetween}>
        <Logo />
        <View style={styles.row}>
          <IconButton icon={Bell} label="Notifications" badge onPress={() => router.push('/notifications')} />
          <Pressable accessibilityRole="button" accessibilityLabel="Menu" onPress={() => router.navigate('/menu')}>
            <Avatar name={ME.firstName} size={44} />
          </Pressable>
        </View>
      </View>

      <AppText variant="h1" style={{ marginTop: 18 }}>
        Bonjour {ME.firstName}
      </AppText>
      <AppText variant="small" style={{ marginTop: 4 }}>
        {DEFAULT_CITY.name} · {fullDate(new Date())}
      </AppText>

      <Card raised style={styles.searchCard}>
        <View style={[styles.row, { height: 48, gap: 12 }]}>
          <Icon icon={LocateFixed} size={20} color={colors.info} />
          <AppText style={{ flex: 1 }} numberOfLines={1}>
            {position.label}
          </AppText>
        </View>
        <Divider inset={32} />
        <Pressable accessibilityRole="search" onPress={() => router.push('/recherche')} style={[styles.row, { height: 54, gap: 12 }]}>
          <Icon icon={Search} size={20} color={colors.green} />
          <AppText variant="h3" style={{ flex: 1, fontSize: 18 }}>
            Où allez-vous ?
          </AppText>
        </Pressable>
      </Card>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} style={{ marginTop: 12, marginHorizontal: -20 }}>
        <View style={{ width: 12 }} />
        <Chip icon={House} label="Maison" onPress={() => router.push({ pathname: '/recherche', params: { to: 'cadjehoun' } })} />
        <Chip icon={Briefcase} label="Travail · Ganhi" onPress={() => router.push({ pathname: '/recherche', params: { to: 'ganhi-centre' } })} />
        <Chip icon={Plus} label="Ajouter" onPress={() => router.push('/recherche')} />
        <View style={{ width: 12 }} />
      </ScrollView>

      <View style={[styles.rowBetween, { marginTop: 22 }]}>
        <AppText variant="h3">Mon prochain trajet</AppText>
        <Pressable onPress={() => router.navigate('/trajets')} hitSlop={8}>
          <AppText variant="small" tone="green" weight="bold">
            Tout voir
          </AppText>
        </Pressable>
      </View>
      <View style={{ marginTop: 10 }}>
        {next ? (
          <BookingCard booking={next.b} trip={next.t} onPress={() => router.push(`/trajet/${next.t.id}`)} />
        ) : (
          <Card style={{ padding: 16 }}>
            <AppText variant="small">Aucun trajet prévu. Cherchez un trajet depuis un point de rassemblement proche.</AppText>
          </Card>
        )}
      </View>

      <View style={[styles.rowBetween, { marginTop: 22 }]}>
        <AppText variant="h3">Points de rassemblement proches</AppText>
        <Pressable onPress={() => router.push('/carte')} hitSlop={8} style={styles.row}>
          <Icon icon={MapIcon} size={15} color={colors.green} />
          <AppText variant="small" tone="green" weight="bold">
            Carte
          </AppText>
        </Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }} style={{ marginTop: 10, marginHorizontal: -20 }}>
        <View style={{ width: 10 }} />
        {nearby.map((p) => (
          <Card key={p.id} onPress={() => router.push({ pathname: '/carte', params: { point: p.id } })} style={styles.pointCard}>
            <View style={[styles.pointIcon, { backgroundColor: colors.infoBg }]}>
              <Icon icon={POINT_ICON[p.type]} size={18} color={colors.brandBlue} />
            </View>
            <AppText variant="label" style={{ marginTop: 8 }} numberOfLines={2}>
              {p.name}
            </AppText>
            <AppText variant="xs" style={{ marginTop: 2 }}>
              {distance(p.km)} · {DEPARTURES_TODAY[p.id] ?? 0} départs
            </AppText>
          </Card>
        ))}
        <View style={{ width: 10 }} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  searchCard: { marginTop: 18, paddingVertical: 6, paddingHorizontal: 16 },
  pointCard: { padding: 12, width: 170 },
  pointIcon: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
});
