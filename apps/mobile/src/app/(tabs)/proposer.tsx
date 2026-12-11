import { useRouter } from 'expo-router';
import { Banknote, Check, ChevronDown, Luggage, MapPin, Minus, Plus, Smartphone, Zap } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, View } from 'react-native';

import { AppText, Button, Card, Chip, Divider, Icon, Screen, Toggle } from '@/components/ui';
import { roadDistanceKm } from '@/config/map';
import { commissionFor, priceRange } from '@/config/pricing';
import { ME_DRIVER_ID, MEETING_POINTS, PLACES } from '@/data/mock';
import { POINT_ICON } from '@/features/meeting-points/pointIcon';
import { fcfa, plural } from '@/lib/format';
import { useAppState } from '@/state/AppState';
import { brand, fontFamily } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';

const TIMES: [number, number][] = [[6, 30], [7, 0], [7, 30], [8, 0], [12, 0], [17, 30], [18, 0]];
const LUGGAGE = ['1 petit bagage', '1 bagage moyen', '2 bagages'];

/** Écran 7 : proposer un trajet (conducteur). Publication en mémoire seulement. */
export default function Proposer() {
  const router = useRouter();
  const { colors } = useTheme();
  const { publishTrip, creditOf } = useAppState();

  const [fromId, setFromId] = useState('ctn-terminus-godomey');
  const [toId, setToId] = useState('ganhi-poste');
  const [open, setOpen] = useState<'from' | 'to' | null>(null);
  const [stops, setStops] = useState<string[]>(['ctn-etoile-rouge']);
  const [timeIdx, setTimeIdx] = useState(0);
  const [today, setToday] = useState(false);
  const [seats, setSeats] = useState(3);
  const [instant, setInstant] = useState(true);
  const [momo, setMomo] = useState(true);
  const [luggageIdx, setLuggageIdx] = useState(1);

  const from = MEETING_POINTS.find((p) => p.id === fromId)!;
  const to = PLACES.find((p) => p.id === toId)!;
  const km = roadDistanceKm(from.coords, to.coords);
  const range = useMemo(() => priceRange(km), [km]);
  const [priceOffset, setPriceOffset] = useState(0);
  const price = Math.min(range.max, Math.max(range.min, range.suggested + priceOffset));
  const pct = (price - range.min) / (range.max - range.min || 1);

  // Arrêts possibles : points proches de la ligne droite départ → arrivée.
  const candidates = useMemo(() => {
    const mid: [number, number] = [(from.coords[0] + to.coords[0]) / 2, (from.coords[1] + to.coords[1]) / 2];
    return MEETING_POINTS.filter((p) => p.id !== from.id && roadDistanceKm(p.coords, to.coords) > 1)
      .map((p) => ({ p, d: roadDistanceKm(p.coords, mid) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 4)
      .map((x) => x.p);
  }, [from, to]);

  const credit = creditOf(ME_DRIVER_ID);
  const cashSeats = Math.min(seats, Math.floor(credit.available / (commissionFor(1) || 1)));

  const publish = () => {
    const d = new Date();
    if (!today) d.setDate(d.getDate() + 1);
    d.setHours(TIMES[timeIdx][0], TIMES[timeIdx][1], 0, 0);
    publishTrip({
      driverId: ME_DRIVER_ID,
      fromPointId: from.id,
      toPlaceId: to.id,
      departure: d,
      durationMin: Math.round(km * 2.5 + 10),
      price,
      seatsLeft: seats,
      instant,
      mobileMoney: momo,
      luggage: LUGGAGE[luggageIdx],
      nonSmoking: true,
      pets: false,
    });
    const msg = 'Votre trajet est visible dans « Trajets ». (Données d’essai : il disparaît à la fermeture de l’app.)';
    if (Platform.OS === 'web') router.navigate('/trajets');
    else Alert.alert('Trajet publié', msg, [{ text: 'Voir mes trajets', onPress: () => router.navigate('/trajets') }]);
  };

  const timeLabel = `${today ? "Aujourd'hui" : 'Demain'} · ${String(TIMES[timeIdx][0]).padStart(2, '0')}:${String(TIMES[timeIdx][1]).padStart(2, '0')}`;

  return (
    <Screen withTabBar>
      <AppText variant="h1">Proposer un trajet</AppText>

      <Card style={{ marginTop: 14, paddingHorizontal: 16, paddingVertical: 4 }}>
        <Pressable style={styles.pick} onPress={() => setOpen(open === 'from' ? null : 'from')}>
          <Icon icon={POINT_ICON[from.type]} size={20} color={colors.brandBlue} />
          <View style={{ flex: 1 }}>
            <AppText variant="xs">Départ · point de rassemblement</AppText>
            <AppText style={styles.bold15}>{from.name}</AppText>
          </View>
          <Icon icon={ChevronDown} size={18} color={colors.textMuted} />
        </Pressable>
        {open === 'from'
          ? MEETING_POINTS.map((p) => (
              <Pressable key={p.id} style={styles.option} onPress={() => { setFromId(p.id); setOpen(null); setPriceOffset(0); }}>
                <AppText style={{ flex: 1 }} tone={p.id === fromId ? 'green' : 'default'}>{p.name}</AppText>
                {p.id === fromId ? <Icon icon={Check} size={16} color={colors.green} /> : null}
              </Pressable>
            ))
          : null}
        <Divider inset={32} />
        <Pressable style={styles.pick} onPress={() => setOpen(open === 'to' ? null : 'to')}>
          <Icon icon={MapPin} size={20} color={colors.green} />
          <View style={{ flex: 1 }}>
            <AppText variant="xs">Arrivée</AppText>
            <AppText style={styles.bold15}>{to.name}</AppText>
          </View>
          <Icon icon={ChevronDown} size={18} color={colors.textMuted} />
        </Pressable>
        {open === 'to'
          ? PLACES.map((p) => (
              <Pressable key={p.id} style={styles.option} onPress={() => { setToId(p.id); setOpen(null); setPriceOffset(0); }}>
                <AppText style={{ flex: 1 }} tone={p.id === toId ? 'green' : 'default'}>{p.name}</AppText>
                {p.id === toId ? <Icon icon={Check} size={16} color={colors.green} /> : null}
              </Pressable>
            ))
          : null}
      </Card>

      <AppText variant="small" tone="default" weight="bold" style={{ marginTop: 12 }}>
        Arrêts possibles sur votre route
      </AppText>
      <View style={[styles.row, { flexWrap: 'wrap', marginTop: 8, gap: 8 }]}>
        {candidates.map((p) => {
          const on = stops.includes(p.id);
          return (
            <Chip
              key={p.id}
              icon={on ? Check : Plus}
              on={on}
              label={p.name.replace('Carrefour ', '')}
              onPress={() => setStops(on ? stops.filter((s) => s !== p.id) : [...stops, p.id])}
            />
          );
        })}
      </View>

      <View style={[styles.row, { marginTop: 16 }]}>
        <Card onPress={() => { if (timeIdx === TIMES.length - 1) setToday(!today); setTimeIdx((timeIdx + 1) % TIMES.length); }} style={styles.half}>
          <AppText variant="xs">Date et heure</AppText>
          <AppText style={[styles.bold15, { marginTop: 2 }]}>{timeLabel}</AppText>
        </Card>
        <Card style={styles.half}>
          <AppText variant="xs">Places</AppText>
          <View style={[styles.row, { justifyContent: 'space-between', marginTop: 2 }]}>
            <Pressable accessibilityLabel="Une place de moins" onPress={() => setSeats(Math.max(1, seats - 1))} style={[styles.step, { backgroundColor: colors.surfaceMuted }]}>
              <Icon icon={Minus} size={16} color={colors.text} />
            </Pressable>
            <AppText style={{ fontFamily: fontFamily.extrabold, fontSize: 18 }}>{seats}</AppText>
            <Pressable accessibilityLabel="Une place de plus" onPress={() => setSeats(Math.min(4, seats + 1))} style={[styles.step, { backgroundColor: colors.primary }]}>
              <Icon icon={Plus} size={16} color={brand.ink} />
            </Pressable>
          </View>
        </Card>
      </View>

      <Card style={{ marginTop: 12, paddingHorizontal: 16, paddingVertical: 14 }}>
        <View style={[styles.row, { justifyContent: 'space-between' }]}>
          <AppText variant="h3" style={{ fontSize: 15 }}>
            Prix par place
          </AppText>
          <AppText variant="amount">{fcfa(price)}</AppText>
        </View>
        <View style={[styles.row, { marginTop: 10 }]}>
          <Pressable accessibilityLabel="Baisser le prix de 50 FCFA" onPress={() => setPriceOffset(price - 50 - range.suggested)} style={[styles.step, { backgroundColor: colors.surfaceMuted }]}>
            <Icon icon={Minus} size={16} color={colors.text} />
          </Pressable>
          <View style={styles.track}>
            <View style={[styles.trackBg, { backgroundColor: colors.border }]} />
            <View style={[styles.trackFill, { backgroundColor: colors.primary, width: `${pct * 100}%` }]} />
            <View style={[styles.thumb, { left: `${pct * 100}%`, borderColor: colors.primary }]} />
          </View>
          <Pressable accessibilityLabel="Monter le prix de 50 FCFA" onPress={() => setPriceOffset(price + 50 - range.suggested)} style={[styles.step, { backgroundColor: colors.primary }]}>
            <Icon icon={Plus} size={16} color={brand.ink} />
          </Pressable>
        </View>
        <View style={[styles.row, { justifyContent: 'space-between', marginTop: 4 }]}>
          <AppText variant="xs">{range.min}</AppText>
          <AppText variant="xs" tone="green" weight="bold">
            Prix conseillé : {fcfa(range.suggested)} ({Math.round(km)} km)
          </AppText>
          <AppText variant="xs">{range.max}</AppText>
        </View>
      </Card>

      <Card style={{ marginTop: 12 }}>
        <View style={styles.setting}>
          <Icon icon={Zap} size={20} color={colors.green} />
          <View style={{ flex: 1 }}>
            <AppText style={styles.bold15}>Réservation instantanée</AppText>
            <AppText variant="xs">Les passagers réservent sans attendre votre accord</AppText>
          </View>
          <Toggle on={instant} onChange={setInstant} label="Réservation instantanée" />
        </View>
        <Divider inset={48} />
        <View style={styles.setting}>
          <Icon icon={Smartphone} size={20} color={colors.info} />
          <View style={{ flex: 1 }}>
            <AppText style={styles.bold15}>Accepter le Mobile Money</AppText>
            <AppText variant="xs">Le liquide dépend de votre crédit commissions</AppText>
          </View>
          <Toggle on={momo} onChange={setMomo} label="Accepter le Mobile Money" />
        </View>
        <Divider inset={48} />
        <Pressable style={styles.setting} onPress={() => setLuggageIdx((luggageIdx + 1) % LUGGAGE.length)}>
          <Icon icon={Luggage} size={20} color={colors.textMuted} />
          <View style={{ flex: 1 }}>
            <AppText style={styles.bold15}>Bagages acceptés</AppText>
            <AppText variant="xs">{LUGGAGE[luggageIdx]} par passager</AppText>
          </View>
          <AppText variant="xs" tone="green" weight="bold">
            Changer
          </AppText>
        </Pressable>
      </Card>

      <Card
        onPress={() => router.navigate('/portefeuille')}
        style={[styles.setting, { marginTop: 12, backgroundColor: cashSeats < seats ? colors.warnBg : colors.surface, borderColor: cashSeats < seats ? colors.warnBg : colors.border }]}>
        <Icon icon={Banknote} size={20} color={cashSeats < seats ? colors.warn : colors.green} />
        <View style={{ flex: 1 }}>
          <AppText style={styles.bold15}>
            {cashSeats >= seats ? 'Liquide accepté sur toutes vos places' : cashSeats > 0 ? `Liquide possible sur ${plural(cashSeats, 'place', 'places')} sur ${seats}` : 'Liquide indisponible'}
          </AppText>
          <AppText variant="xs" tone={cashSeats < seats ? 'warn' : 'muted'}>
            Crédit commissions : {fcfa(credit.available)} · {fcfa(commissionFor(1))} par place payée en liquide
            {cashSeats < seats ? (momo ? '. Les autres places restent réservables en Mobile Money. Rechargez dans le portefeuille.' : '. Rechargez dans le portefeuille ou acceptez le Mobile Money.') : ''}
          </AppText>
        </View>
      </Card>

      <Button style={{ marginTop: 20 }} label="Publier le trajet" disabled={cashSeats === 0 && !momo} onPress={publish} />
      <AppText variant="xs" style={{ marginTop: 8, textAlign: 'center' }}>
        {plural(seats, 'place', 'places')} · {stops.length ? `${plural(stops.length, 'arrêt', 'arrêts')} possible${stops.length > 1 ? 's' : ''}` : 'sans arrêt'}
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  pick: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 56 },
  option: { flexDirection: 'row', alignItems: 'center', height: 40, paddingLeft: 32 },
  bold15: { fontFamily: fontFamily.bold, fontSize: 15 },
  half: { flex: 1, paddingHorizontal: 14, paddingVertical: 12 },
  step: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  track: { flex: 1, height: 28, justifyContent: 'center' },
  trackBg: { position: 'absolute', left: 0, right: 0, height: 5, borderRadius: 3 },
  trackFill: { position: 'absolute', left: 0, height: 5, borderRadius: 3 },
  thumb: { position: 'absolute', width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff', borderWidth: 3, marginLeft: -12 },
  setting: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
});
