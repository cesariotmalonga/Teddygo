import { Image } from 'expo-image';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PrimaryButton } from '@/components/PrimaryButton';
import { DEFAULT_CITY } from '@/config/countries';
import { roadDistanceKm } from '@/config/map';
import { useUserPosition } from '@/features/location/useUserPosition';
import { MeetingPointsMap } from '@/features/meeting-points/MeetingPointsMap';
import { COTONOU_SEED } from '@/features/meeting-points/seed-cotonou';
import { font, radius, spacing } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

export default function Home() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const position = useUserPosition();
  const userCoords = position.status === 'ok' ? position.coords : null;

  const nearby = useMemo(() => {
    const from = userCoords ?? DEFAULT_CITY.center;
    return COTONOU_SEED.map((p) => ({ ...p, km: roadDistanceKm(from, p.coords) }))
      .sort((a, b) => a.km - b.km)
      .slice(0, 5);
  }, [userCoords]);

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <View style={styles.map}>
        <MeetingPointsMap
          points={COTONOU_SEED}
          center={userCoords ?? DEFAULT_CITY.center}
          zoom={DEFAULT_CITY.zoom}
          showUser={userCoords !== null}
        />
        <SafeAreaView edges={['top']} style={styles.header} pointerEvents="none">
          <Image source={require('@/assets/brand/logo-vert.png')} style={styles.logo} contentFit="contain" />
        </SafeAreaView>
      </View>

      <SafeAreaView edges={['bottom']} style={[styles.sheet, { backgroundColor: colors.surface }]}>
        <Text style={[styles.title, { color: colors.text }]}>{t('home.greeting')}</Text>
        <View style={styles.actions}>
          <PrimaryButton label={t('home.search')} />
          <PrimaryButton label={t('home.publish')} variant="secondary" />
        </View>

        {position.status === 'denied' ? (
          <Text style={[styles.muted, { color: colors.textMuted }]}>{t('location.denied')}</Text>
        ) : null}

        <Text style={[styles.section, { color: colors.text }]}>{t('home.nearby')}</Text>
        <FlatList
          data={nearby}
          keyExtractor={(p) => p.id}
          renderItem={({ item }) => (
            <View style={[styles.row, { borderColor: colors.border }]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.rowTitle, { color: colors.text }]}>{item.name}</Text>
                <Text style={[styles.muted, { color: colors.textMuted }]}>
                  {t(`meetingPoints.types.${item.type}`)}
                  {item.verified ? '' : ` · ${t('meetingPoints.toVerify')}`}
                </Text>
              </View>
              <Text style={[styles.muted, { color: colors.textMuted }]}>
                {t('meetingPoints.distance', { km: item.km.toFixed(1) })}
              </Text>
            </View>
          )}
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  map: { flex: 1 },
  header: { position: 'absolute', top: 0, left: 0, right: 0, alignItems: 'center' },
  logo: { width: 140, height: 48, marginTop: spacing.sm },
  sheet: { maxHeight: '55%', borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: spacing.md, gap: spacing.sm },
  title: { fontSize: font.title, fontWeight: '800' },
  actions: { flexDirection: 'row', gap: spacing.sm },
  section: { fontSize: font.body, fontWeight: '700', marginTop: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.sm, borderBottomWidth: StyleSheet.hairlineWidth },
  rowTitle: { fontSize: font.body, fontWeight: '600' },
  muted: { fontSize: font.small },
});
