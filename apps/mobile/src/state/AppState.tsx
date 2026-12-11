import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import { TRIPS } from '@/data/mock';
import type { Booking, Trip } from '@/data/types';

/**
 * État de l'app en mémoire (données fictives). Tout est perdu à la fermeture de l'app :
 * c'est voulu tant que la base Supabase n'est pas branchée.
 */
type Ctx = {
  trips: Trip[];
  bookings: Booking[];
  publishedTripIds: string[];
  driverMode: boolean;
  setDriverMode: (v: boolean) => void;
  book: (b: Omit<Booking, 'id' | 'code' | 'status'> & { instant: boolean }) => Booking;
  cancelBooking: (id: string) => void;
  publishTrip: (t: Omit<Trip, 'id'>) => Trip;
};

const AppStateContext = createContext<Ctx | null>(null);

const randomCode = () => String(Math.floor(1000 + Math.random() * 9000));

const INITIAL_BOOKINGS: Booking[] = [
  { id: 'b1', tripId: 't1', seats: 1, bags: 1, payment: 'mobile_money', operator: 'MTN MoMo', phone: '97 12 34 56', code: '4821', status: 'confirmed', total: 800, fee: 100 },
];

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [trips, setTrips] = useState<Trip[]>(TRIPS);
  const [bookings, setBookings] = useState<Booking[]>(INITIAL_BOOKINGS);
  const [publishedTripIds, setPublished] = useState<string[]>([]);
  const [driverMode, setDriverMode] = useState(false);

  const value = useMemo<Ctx>(
    () => ({
      trips,
      bookings,
      publishedTripIds,
      driverMode,
      setDriverMode,
      book: ({ instant, ...b }) => {
        const booking: Booking = { ...b, id: `b${Date.now()}`, code: randomCode(), status: instant ? 'confirmed' : 'pending' };
        setBookings((prev) => [booking, ...prev]);
        setTrips((prev) => prev.map((t) => (t.id === b.tripId ? { ...t, seatsLeft: Math.max(0, t.seatsLeft - b.seats) } : t)));
        return booking;
      },
      cancelBooking: (id) => {
        const b = bookings.find((x) => x.id === id);
        setBookings((prev) => prev.filter((x) => x.id !== id));
        if (b) setTrips((prev) => prev.map((t) => (t.id === b.tripId ? { ...t, seatsLeft: t.seatsLeft + b.seats } : t)));
      },
      publishTrip: (t) => {
        const trip: Trip = { ...t, id: `pub${Date.now()}` };
        setTrips((prev) => [...prev, trip]);
        setPublished((prev) => [trip.id, ...prev]);
        return trip;
      },
    }),
    [trips, bookings, publishedTripIds, driverMode],
  );

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState doit être utilisé dans AppStateProvider');
  return ctx;
}
