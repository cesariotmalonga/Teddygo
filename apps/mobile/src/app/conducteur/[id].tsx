import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, BadgeCheck, Car, CircleCheck, Share2, Star } from 'lucide-react-native';
import { Share, StyleSheet, View } from 'react-native';

import { AppText, Avatar, Card, Icon, IconButton, Rating, Screen, Tag } from '@/components/ui';
import { driverById, REVIEWS } from '@/data/mock';
import { brand } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

/** Écran 9 : profil du conducteur (confiance). */
export default function ProfilConducteur() {
  const router = useRouter();
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const d = driverById(id);
  if (!d) return <Screen title="Conducteur"><AppText>Profil introuvable.</AppText></Screen>;

  return (
    <Screen contentStyle={{ paddingHorizontal: 20 }}>
      <View style={styles.rowBetween}>
        <IconButton icon={ArrowLeft} label="Retour" onPress={() => router.back()} />
        <IconButton icon={Share2} label="Partager" onPress={() => Share.share({ message: `${d.name}, conducteur ${d.level.toLowerCase()} sur TEDDYGO` }).catch(() => {})} />
      </View>

      <View style={{ alignItems: 'center', marginTop: -6 }}>
        <View>
          <Avatar name={d.name} size={92} />
          <View style={[styles.verified, { borderColor: colors.background }]}>
            <Icon icon={BadgeCheck} size={16} color={brand.ink} />
          </View>
        </View>
        <AppText variant="h1" style={{ marginTop: 10, fontSize: 26 }}>
          {d.name}
        </AppText>
        <View style={[styles.row, { marginTop: 6 }]}>
          <Tag label={`Conducteur ${d.level.toLowerCase()}`} tone="green" />
          <Rating value={d.rating} />
          <AppText variant="xs">({d.reviewsCount} avis)</AppText>
        </View>
      </View>

      <Card style={styles.stats}>
        {[
          [String(d.trips), 'trajets'],
          [`${d.cancelRate} %`, 'annulation'],
          [String(d.memberSince), 'membre depuis'],
        ].map(([v, l], k) => (
          <View key={l} style={[styles.stat, k > 0 && { borderLeftWidth: 1, borderLeftColor: colors.border }]}>
            <AppText variant="price" style={{ fontSize: 19 }}>
              {v}
            </AppText>
            <AppText variant="xs">{l}</AppText>
          </View>
        ))}
      </Card>

      <AppText variant="h3" style={{ marginTop: 18 }}>
        Vérifié par TEDDYGO
      </AppText>
      <View style={[styles.row, { flexWrap: 'wrap', marginTop: 10 }]}>
        {d.verified.map((v) => (
          <Tag key={v} icon={CircleCheck} label={v} tone="green" height={28} />
        ))}
      </View>

      <Card style={[styles.row, { marginTop: 14, paddingHorizontal: 16, paddingVertical: 12, gap: 12 }]}>
        <View style={[styles.carIcon, { backgroundColor: colors.surfaceMuted }]}>
          <Icon icon={Car} size={22} color={colors.text} />
        </View>
        <View style={{ flex: 1 }}>
          <AppText variant="label" style={{ fontSize: 15 }}>
            {d.car.model} {d.car.color}
          </AppText>
          <AppText variant="xs">
            {d.car.plate} · {d.car.seats} places{d.car.aircon ? ' · climatisée' : ''}
          </AppText>
        </View>
      </Card>

      <AppText variant="h3" style={{ marginTop: 18 }}>
        Avis des passagers
      </AppText>
      {REVIEWS.map((r) => (
        <Card key={r.id} style={{ marginTop: 10, paddingHorizontal: 14, paddingVertical: 12 }}>
          <View style={styles.row}>
            <Avatar name={r.author} size={32} />
            <View style={{ flex: 1 }}>
              <AppText variant="label">{r.author}</AppText>
              <AppText variant="xs">{r.when}</AppText>
            </View>
            <View style={{ flexDirection: 'row', gap: 1 }}>
              {Array.from({ length: 5 }, (_, i) => (
                <Star key={i} size={13} color={brand.star} fill={i < r.rating ? brand.star : 'none'} />
              ))}
            </View>
          </View>
          <AppText variant="small" tone="default" style={{ marginTop: 8 }}>
            {r.text}
          </AppText>
          <View style={[styles.row, { marginTop: 8, gap: 6 }]}>
            {r.tags.map((t) => (
              <Tag key={t} label={t} />
            ))}
          </View>
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  verified: { position: 'absolute', right: -2, bottom: 2, width: 30, height: 30, borderRadius: 15, backgroundColor: brand.green, alignItems: 'center', justifyContent: 'center', borderWidth: 3 },
  stats: { flexDirection: 'row', marginTop: 16, paddingVertical: 14 },
  stat: { flex: 1, alignItems: 'center' },
  carIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
