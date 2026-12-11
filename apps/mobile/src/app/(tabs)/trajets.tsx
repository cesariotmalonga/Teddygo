import { useRouter } from 'expo-router';
import { Search } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Platform, Pressable, View } from 'react-native';

import { AppText, Button, Card, Screen, Segmented } from '@/components/ui';
import { BookingCard, TripCard } from '@/features/trips/TripCard';
import { useAppState } from '@/state/AppState';

/** Onglet Trajets : réservations (passager) et trajets publiés (conducteur). */
export default function Trajets() {
  const router = useRouter();
  const { bookings, trips, publishedTripIds, cancelBooking } = useAppState();
  const [tab, setTab] = useState<'booked' | 'published'>('booked');

  const booked = bookings
    .map((b) => ({ b, t: trips.find((t) => t.id === b.tripId)! }))
    .filter((x) => x.t)
    .sort((a, z) => a.t.departure.getTime() - z.t.departure.getTime());
  const published = trips.filter((t) => publishedTripIds.includes(t.id));

  const askCancel = (id: string) => {
    if (Platform.OS === 'web') return cancelBooking(id);
    Alert.alert('Annuler la réservation ?', 'La place sera rendue au conducteur.', [
      { text: 'Garder', style: 'cancel' },
      { text: 'Annuler la réservation', style: 'destructive', onPress: () => cancelBooking(id) },
    ]);
  };

  return (
    <Screen withTabBar>
      <AppText variant="h1">Mes trajets</AppText>
      <View style={{ marginTop: 14 }}>
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { value: 'booked', label: `Réservés (${booked.length})` },
            { value: 'published', label: `Publiés (${published.length})` },
          ]}
        />
      </View>

      {tab === 'booked' ? (
        booked.length ? (
          booked.map(({ b, t }) => (
            <View key={b.id} style={{ marginTop: 12 }}>
              <BookingCard booking={b} trip={t} onPress={() => router.push(`/trajet/${t.id}`)} />
              <Pressable onPress={() => askCancel(b.id)} hitSlop={6} style={{ alignSelf: 'flex-end', marginTop: 6 }}>
                <AppText variant="small" tone="danger" weight="bold">
                  Annuler
                </AppText>
              </Pressable>
            </View>
          ))
        ) : (
          <Empty text="Aucune réservation pour l’instant." action="Rechercher un trajet" onPress={() => router.push('/recherche')} />
        )
      ) : published.length ? (
        published.map((t) => (
          <View key={t.id} style={{ marginTop: 12 }}>
            <TripCard trip={t} onPress={() => router.push(`/trajet/${t.id}`)} />
          </View>
        ))
      ) : (
        <Empty text="Vous n’avez publié aucun trajet." action="Proposer un trajet" onPress={() => router.navigate('/proposer')} />
      )}
    </Screen>
  );
}

function Empty({ text, action, onPress }: { text: string; action: string; onPress: () => void }) {
  return (
    <Card style={{ marginTop: 14, padding: 16, gap: 12 }}>
      <AppText variant="small">{text}</AppText>
      <Button icon={Search} label={action} onPress={onPress} />
    </Card>
  );
}
