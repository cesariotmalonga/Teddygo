import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, BadgeCheck, Bus, Car, CircleDot, Footprints, Fuel, Lightbulb, LocateFixed, MapPin, Navigation, Search } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppText, Button, Card, Chip, Icon, IconButton, Tag } from '@/components/ui';
import { DEFAULT_CITY } from '@/config/countries';
import { DEPARTURES_TODAY, MEETING_POINTS } from '@/data/mock';
import { usePosition } from '@/features/location/PositionProvider';
import { AppMap, HAS_NATIVE_MAP } from '@/features/map/AppMap';
import { sortByDistance } from '@/features/meeting-points/nearby';
import { POINT_ICON } from '@/features/meeting-points/pointIcon';
import type { MeetingPointType } from '@/features/meeting-points/types';
import { distance, walkMinutes } from '@/lib/format';
import { brand } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

type Filter = 'all' | MeetingPointType;
const FILTERS: { value: Filter; label: string; icon?: typeof Bus }[] = [
  { value: 'all', label: 'Tous' },
  { value: 'gare_routiere', label: 'Gares', icon: Bus },
  { value: 'carrefour', label: 'Carrefours', icon: CircleDot },
  { value: 'station', label: 'Stations', icon: Fuel },
];
const TYPE_LABEL: Record<MeetingPointType, string> = {
  gare_routiere: 'Gare routière',
  carrefour: 'Carrefour',
  station: 'Station-service',
  marche: 'Marché',
  repere: 'Repère',
};

/** Écran 2 : carte des points de rassemblement + fiche du point sélectionné. */
export default function Carte() {
  const router = useRouter();
  const { colors } = useTheme();
  const params = useLocalSearchParams<{ point?: string }>();
  const position = usePosition();
  const [filter, setFilter] = useState<Filter>('all');
  const [selectedId, setSelectedId] = useState<string | null>(params.point ?? null);
  const [query, setQuery] = useState('');
  const [center, setCenter] = useState<[number, number]>(() => MEETING_POINTS.find((p) => p.id === params.point)?.coords ?? position.coords);

  const points = useMemo(() => MEETING_POINTS.filter((p) => filter === 'all' || p.type === filter), [filter]);
  const withKm = useMemo(() => sortByDistance(position.coords), [position.coords]);
  const selected = withKm.find((p) => p.id === selectedId);
  const matches = query.trim()
    ? withKm.filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 5)
    : [];

  const select = (id: string | null) => {
    setSelectedId(id);
    const p = MEETING_POINTS.find((x) => x.id === id);
    if (p) setCenter(p.coords);
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <AppMap
        points={points}
        selectedId={selectedId}
        onSelectPoint={select}
        center={center}
        zoom={DEFAULT_CITY.zoom + 1}
        user={position.coords}
      />

      <SafeAreaView edges={['top']} style={styles.top} pointerEvents="box-none">
        <View style={styles.row}>
          <IconButton icon={ArrowLeft} label="Retour" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
          <Card raised style={styles.search}>
            <Icon icon={Search} size={18} color={colors.textMuted} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Chercher un point ou un lieu"
              placeholderTextColor={colors.textMuted}
              style={[styles.input, { color: colors.text }]}
              returnKeyType="search"
            />
          </Card>
        </View>
        {matches.length ? (
          <Card raised style={{ marginTop: 8, marginLeft: 54 }}>
            {matches.map((p) => (
              <Pressable
                key={p.id}
                onPress={() => {
                  select(p.id);
                  setQuery('');
                }}
                style={styles.match}>
                <Icon icon={POINT_ICON[p.type]} size={18} color={colors.info} />
                <AppText style={{ flex: 1 }} numberOfLines={1}>
                  {p.name}
                </AppText>
                <AppText variant="xs">{distance(p.km)}</AppText>
              </Pressable>
            ))}
          </Card>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }} style={{ marginTop: 10 }}>
            {FILTERS.map((f) => (
              <Chip key={f.value} label={f.label} icon={f.icon} on={filter === f.value} onPress={() => setFilter(f.value)} />
            ))}
          </ScrollView>
        )}
        {!HAS_NATIVE_MAP ? (
          <View style={[styles.preview, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <AppText variant="xs">Aperçu simplifié · la carte détaillée s’affiche dans l’app installée</AppText>
          </View>
        ) : null}
      </SafeAreaView>

      <IconButton
        icon={LocateFixed}
        label="Me localiser"
        color={colors.info}
        onPress={() => {
          if (!position.isReal) position.request();
          setCenter([...position.coords]);
        }}
        style={[styles.locate, { bottom: selected ? 330 : 40 }]}
      />

      {selected ? (
        <SafeAreaView edges={['bottom']} style={[styles.sheet, { backgroundColor: colors.surface }]}>
          <View style={[styles.grab, { backgroundColor: colors.border }]} />
          <View style={[styles.row, { marginTop: 8, gap: 12 }]}>
            <View style={[styles.bigIcon, { backgroundColor: brand.green }]}>
              <Icon icon={POINT_ICON[selected.type]} size={26} color={brand.ink} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="h2" numberOfLines={2}>
                {selected.name}
              </AppText>
              <View style={[styles.row, { gap: 5, marginTop: 3 }]}>
                <AppText variant="small">{TYPE_LABEL[selected.type]} ·</AppText>
                {selected.verified ? (
                  <>
                    <Icon icon={BadgeCheck} size={14} color={colors.green} />
                    <AppText variant="small" tone="green">
                      Point vérifié
                    </AppText>
                  </>
                ) : (
                  <AppText variant="small" tone="info">
                    À vérifier sur le terrain
                  </AppText>
                )}
              </View>
            </View>
          </View>
          <View style={styles.tags}>
            <Tag icon={Footprints} tone="blue" label={`${distance(selected.km)} · ${walkMinutes(selected.km)} min à pied`} />
            <Tag icon={Car} tone="green" label={`${DEPARTURES_TODAY[selected.id] ?? 0} départs aujourd'hui`} />
            {selected.lit ? <Tag icon={Lightbulb} label="Éclairé la nuit" /> : null}
          </View>
          {selected.landmark ? (
            <View style={[styles.landmark, { backgroundColor: colors.surfaceMuted }]}>
              <Icon icon={MapPin} size={18} color={colors.textMuted} />
              <AppText variant="small" tone="default" style={{ flex: 1 }}>
                <AppText variant="small" tone="default" weight="bold">
                  Repère :{' '}
                </AppText>
                {selected.landmark}
              </AppText>
            </View>
          ) : null}
          <View style={[styles.row, { marginTop: 16 }]}>
            <Button style={{ flex: 1 }} icon={Navigation} label="Partir d'ici" onPress={() => router.push({ pathname: '/recherche', params: { from: selected.id } })} />
            <Button style={{ flex: 1 }} variant="secondary" icon={MapPin} label="Aller ici" onPress={() => router.push({ pathname: '/recherche', params: { to: selected.id } })} />
          </View>
        </SafeAreaView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  top: { position: 'absolute', top: 0, left: 16, right: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  search: { flex: 1, height: 48, borderRadius: 24, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 10 },
  input: { flex: 1, fontSize: 16, height: 46 },
  match: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, height: 46 },
  preview: { alignSelf: 'flex-start', marginTop: 8, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, borderWidth: 1 },
  locate: { position: 'absolute', right: 16 },
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 20, paddingBottom: 16, elevation: 12, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 30, shadowOffset: { width: 0, height: -8 } },
  grab: { width: 40, height: 5, borderRadius: 3, alignSelf: 'center', marginTop: 10, marginBottom: 6 },
  bigIcon: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  tags: { flexDirection: 'row', gap: 6, marginTop: 14, flexWrap: 'wrap' },
  landmark: { flexDirection: 'row', gap: 10, marginTop: 14, padding: 12, borderRadius: 12, alignItems: 'flex-start' },
});
