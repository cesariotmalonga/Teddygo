import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowUpDown, Calendar, ChevronRight, Clock, Footprints, Heart, LocateFixed, Luggage, MapPin, Search, Users, X } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { AppText, Button, Card, Chip, Divider, Icon, Radio, RouteDots, Screen, Segmented } from '@/components/ui';
import { destinationById, FAVORITE_IDS, HISTORY_IDS, searchDestinations, type Destination } from '@/data/destinations';
import { DEPARTURES_TODAY } from '@/data/mock';
import { usePosition } from '@/features/location/PositionProvider';
import { sortByDistance } from '@/features/meeting-points/nearby';
import { POINT_ICON } from '@/features/meeting-points/pointIcon';
import { distance, plural } from '@/lib/format';
import { brand, fontFamily } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

const TIMES = ['06:30', '07:30', '08:30', '12:00', '17:30'];

/** Écran 5 : recherche d'itinéraire. */
export default function Recherche() {
  const router = useRouter();
  const { colors } = useTheme();
  const params = useLocalSearchParams<{ from?: string; to?: string }>();
  const position = usePosition();

  const [dest, setDest] = useState<Destination | undefined>(() => destinationById(params.to));
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(!params.to);
  const [day, setDay] = useState<'today' | 'tomorrow'>('tomorrow');
  const [timeIdx, setTimeIdx] = useState(0);
  const [seats, setSeats] = useState(1);
  const [bags, setBags] = useState(1);
  const [tab, setTab] = useState<'history' | 'favorites'>('history');

  const nearby = useMemo(() => {
    const sorted = sortByDistance(position.coords);
    const forced = sorted.find((p) => p.id === params.from);
    const top = sorted.slice(0, 3);
    return forced && !top.includes(forced) ? [forced, ...top.slice(0, 2)] : top;
  }, [position.coords, params.from]);
  const [fromId, setFromId] = useState<string | undefined>(params.from ?? nearby[0]?.id);

  const suggestions = searchDestinations(query);
  const quick = (tab === 'history' ? HISTORY_IDS : FAVORITE_IDS).map((id) => destinationById(id)).filter((d): d is Destination => !!d);

  const pick = (d: Destination) => {
    setDest(d);
    setQuery('');
    setEditing(false);
  };

  const go = () => {
    if (!dest) return;
    router.push({
      pathname: '/resultats',
      params: { to: dest.id, from: fromId ?? '', day, time: TIMES[timeIdx], seats: String(seats), bags: String(bags) },
    });
  };

  return (
    <Screen
      title="Votre itinéraire"
      footer={<Button icon={Search} label="Rechercher" onPress={go} disabled={!dest} />}>
      <Card style={styles.route}>
        <RouteDots gap={34} size={12} />
        <View style={{ flex: 1 }}>
          <View style={styles.field}>
            <AppText numberOfLines={1}>{position.label}</AppText>
          </View>
          <Divider />
          {editing || !dest ? (
            <View style={styles.field}>
              <TextInput
                autoFocus={!params.to}
                value={query}
                onChangeText={setQuery}
                placeholder="Où allez-vous ?"
                placeholderTextColor={colors.textMuted}
                style={[styles.input, { color: colors.text }]}
                returnKeyType="search"
                onSubmitEditing={() => suggestions[0] && pick(suggestions[0])}
              />
              {query ? (
                <Pressable onPress={() => setQuery('')} hitSlop={8} accessibilityLabel="Effacer">
                  <Icon icon={X} size={18} color={colors.textMuted} />
                </Pressable>
              ) : null}
            </View>
          ) : (
            <Pressable style={styles.field} onPress={() => setEditing(true)}>
              <AppText variant="h3" numberOfLines={1}>
                {dest.name}
              </AppText>
            </Pressable>
          )}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Modifier l'arrivée"
          onPress={() => setEditing(true)}
          style={[styles.swap, { backgroundColor: colors.surfaceMuted }]}>
          <Icon icon={ArrowUpDown} size={18} color={colors.text} />
        </Pressable>
      </Card>

      {suggestions.length ? (
        <Card style={{ marginTop: 8 }}>
          {suggestions.map((d, i) => (
            <View key={d.id}>
              {i ? <Divider inset={46} /> : null}
              <Pressable onPress={() => pick(d)} style={styles.listRow}>
                <Icon icon={MapPin} size={18} color={colors.textMuted} />
                <View style={{ flex: 1 }}>
                  <AppText style={{ fontSize: 15 }}>{d.name}</AppText>
                  <AppText variant="xs">{d.area}</AppText>
                </View>
              </Pressable>
            </View>
          ))}
        </Card>
      ) : null}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} style={{ marginTop: 12 }}>
        <Chip icon={Calendar} label={`${day === 'today' ? "Aujourd'hui" : 'Demain'} · ${TIMES[timeIdx]}`} onPress={() => {
          if (timeIdx === TIMES.length - 1) setDay(day === 'today' ? 'tomorrow' : 'today');
          setTimeIdx((timeIdx + 1) % TIMES.length);
        }} />
        <Chip icon={Users} label={plural(seats, 'adulte', 'adultes')} onPress={() => setSeats((seats % 4) + 1)} />
        <Chip icon={Luggage} label={bags ? plural(bags, 'bagage', 'bagages') : 'Sans bagage'} onPress={() => setBags((bags + 1) % 3)} />
      </ScrollView>
      <AppText variant="xs" style={{ marginTop: 6 }}>
        Touchez une pastille pour changer l’heure, les places ou les bagages.
      </AppText>

      <View style={[styles.row, { marginTop: 20 }]}>
        <Icon icon={Footprints} size={16} color={colors.info} />
        <AppText variant="h3" style={{ fontSize: 15 }}>
          Points de départ les plus proches
        </AppText>
      </View>
      <Card style={{ marginTop: 10 }}>
        {nearby.map((p, i) => {
          const sel = p.id === fromId;
          return (
            <View key={p.id}>
              {i ? <Divider inset={66} /> : null}
              <Pressable accessibilityRole="radio" accessibilityState={{ checked: sel }} onPress={() => setFromId(p.id)} style={styles.pointRow}>
                <View style={[styles.pointIcon, { backgroundColor: sel ? colors.primary : colors.infoBg }]}>
                  <Icon icon={POINT_ICON[p.type]} size={19} color={sel ? brand.ink : colors.brandBlue} />
                </View>
                <View style={{ flex: 1 }}>
                  <AppText style={{ fontFamily: fontFamily.bold, fontSize: 15 }} numberOfLines={1}>
                    {p.name}
                  </AppText>
                  <AppText variant="xs">
                    {distance(p.km)} · {DEPARTURES_TODAY[p.id] ?? 0} départs
                  </AppText>
                </View>
                <Radio on={sel} />
              </Pressable>
            </View>
          );
        })}
      </Card>

      <View style={{ marginTop: 22 }}>
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { value: 'history', label: 'Historique' },
            { value: 'favorites', label: 'Favoris' },
          ]}
        />
      </View>
      {quick.map((d) => (
        <View key={d.id}>
          <Pressable onPress={() => pick(d)} style={styles.histRow}>
            <Icon icon={tab === 'history' ? Clock : Heart} size={18} color={colors.textMuted} />
            <View style={{ flex: 1 }}>
              <AppText style={{ fontSize: 15 }}>{d.name}</AppText>
              <AppText variant="xs">{d.area}</AppText>
            </View>
            <Icon icon={ChevronRight} size={18} color={colors.textMuted} />
          </Pressable>
          <Divider inset={32} />
        </View>
      ))}
      <Pressable onPress={() => position.request()} style={[styles.histRow, { height: 52 }]}>
        <Icon icon={LocateFixed} size={18} color={colors.green} />
        <AppText tone="green" style={{ fontFamily: fontFamily.bold, fontSize: 15 }}>
          {position.isReal ? 'Position GPS utilisée' : 'Utiliser ma position'}
        </AppText>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  route: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 6, paddingLeft: 16, paddingRight: 8 },
  field: { height: 50, flexDirection: 'row', alignItems: 'center', gap: 8 },
  input: { flex: 1, fontSize: 16, fontFamily: fontFamily.bold, height: 48 },
  swap: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 14, height: 56 },
  pointRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  pointIcon: { width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  histRow: { flexDirection: 'row', alignItems: 'center', gap: 14, height: 56 },
});
