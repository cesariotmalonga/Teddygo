import { useLocalSearchParams, useRouter } from 'expo-router';
import { CircleCheck, Hourglass } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppText, Button, Card, Icon, Screen } from '@/components/ui';
import { BookingCard } from '@/features/trips/TripCard';
import { fcfa } from '@/lib/format';
import { useAppState } from '@/state/AppState';
import { useTheme } from '@/theme/useTheme';

/** Réservation enregistrée : code de prise en charge à donner au conducteur. */
export default function Confirmation() {
  const router = useRouter();
  const { colors } = useTheme();
  const { booking: bookingId } = useLocalSearchParams<{ booking: string }>();
  const { bookings, trips } = useAppState();
  const booking = bookings.find((b) => b.id === bookingId);
  const trip = booking && trips.find((t) => t.id === booking.tripId);

  if (!booking || !trip) {
    return (
      <Screen>
        <Button label="Retour à l'accueil" onPress={() => router.replace('/')} />
      </Screen>
    );
  }
  const confirmed = booking.status === 'confirmed';

  return (
    <Screen footer={<Button label="Retour à l'accueil" onPress={() => router.replace('/')} />}>
      <View style={styles.hero}>
        <View style={[styles.badge, { backgroundColor: confirmed ? colors.greenBg : colors.warnBg }]}>
          <Icon icon={confirmed ? CircleCheck : Hourglass} size={40} color={confirmed ? colors.green : colors.warn} />
        </View>
        <AppText variant="h1" style={{ textAlign: 'center', marginTop: 16 }}>
          {confirmed ? 'Place réservée !' : 'Demande envoyée'}
        </AppText>
        <AppText variant="small" style={{ textAlign: 'center', marginTop: 6 }}>
          {confirmed
            ? 'Donnez votre code au conducteur au point de rassemblement.'
            : 'Le conducteur doit accepter. Vous serez prévenu, et rien n’est débité avant son accord.'}
        </AppText>
      </View>
      <BookingCard booking={booking} trip={trip} />
      <Card style={{ marginTop: 12, padding: 14 }}>
        <AppText variant="small">
          {booking.payment === 'cash'
            ? `À payer en liquide au conducteur : ${fcfa(booking.total - booking.fee)}. Frais de réservation : ${fcfa(booking.fee)}.`
            : `Payé par ${booking.operator} : ${fcfa(booking.total)} (simulation, aucun argent réel).`}
        </AppText>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', paddingVertical: 24 },
  badge: { width: 84, height: 84, borderRadius: 42, alignItems: 'center', justifyContent: 'center' },
});
