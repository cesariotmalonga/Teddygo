import { Star } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { avatarColors, brand, fontFamily } from '@/theme/tokens';
import { AppText } from './AppText';

export function Avatar({ name, size = 44 }: { name: string; size?: number }) {
  const initial = name.trim()[0]?.toUpperCase() ?? '?';
  return (
    <View style={[styles.av, { width: size, height: size, borderRadius: size / 2, backgroundColor: avatarColors[initial] ?? '#4C5A52' }]}>
      <AppText style={{ color: '#fff', fontFamily: fontFamily.extrabold, fontSize: Math.round(size * 0.36) }}>{initial}</AppText>
    </View>
  );
}

/** Note avec étoile : « ★ 4,8 ». */
export function Rating({ value }: { value: number }) {
  return (
    <View style={styles.rating}>
      <Star size={14} color={brand.star} fill={brand.star} />
      <AppText style={styles.ratingText}>{value.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  av: { alignItems: 'center', justifyContent: 'center' },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  ratingText: { fontFamily: fontFamily.bold, fontSize: 13 },
});
