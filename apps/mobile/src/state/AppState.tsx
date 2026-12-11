import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import { INITIAL_CREDITS, ME_DRIVER_ID, TRIPS, WALLET } from '@/data/mock';
import type { Booking, DriverCredit, Trip, WalletTx } from '@/data/types';

/**
 * État de l'app en mémoire (données fictives). Tout est perdu à la fermeture de l'app :
 * c'est voulu tant que la base Supabase n'est pas branchée. Les mêmes règles seront
 * appliquées côté serveur (migration 0002_driver_credit.sql) : l'app ne fait qu'afficher.
 */
type Ctx = {
  trips: Trip[];
  bookings: Booking[];
  publishedTripIds: string[];
  driverMode: boolean;
  setDriverMode: (v: boolean) => void;
  /** Crédit commissions d'un chauffeur. */
  creditOf: (driverId: string) => DriverCredit & { available: number };
  /** Gains retirables du chauffeur « moi ». */
  earnings: number;
  /** Mouvements du portefeuille du chauffeur « moi » (gains et crédit), plus récents d'abord. */
  ledger: WalletTx[];
  book: (b: Omit<Booking, 'id' | 'code' | 'status'> & { instant: boolean }) => Booking;
  cancelBooking: (id: string) => void;
  publishTrip: (t: Omit<Trip, 'id'>) => Trip;
  /** Recharge du crédit en Mobile Money (simulée) ou depuis les gains. */
  topUpCredit: (amount: number, source: 'mobile_money' | 'earnings', operator?: string) => void;
  withdrawEarnings: () => number;
};

const AppStateContext = createContext<Ctx | null>(null);

const randomCode = () => String(Math.floor(1000 + Math.random() * 9000));

const INITIAL_BOOKINGS: Booking[] = [
  { id: 'b1', tripId: 't1', seats: 1, bags: 1, payment: 'mobile_money', operator: 'MTN MoMo', phone: '97 12 34 56', code: '4821', status: 'confirmed', total: 800, fee: 100 },
];

/** Erreur levée quand le crédit du chauffeur ne couvre pas les frais d'une réservation en liquide. */
export class InsufficientCreditError extends Error {}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [trips, setTrips] = useState<Trip[]>(TRIPS);
  const [bookings, setBookings] = useState<Booking[]>(INITIAL_BOOKINGS);
  const [publishedTripIds, setPublished] = useState<string[]>([]);
  const [driverMode, setDriverMode] = useState(false);
  const [credits, setCredits] = useState<Record<string, DriverCredit>>(INITIAL_CREDITS);
  const [earnings, setEarnings] = useState(WALLET.balance);
  const [ledger, setLedger] = useState<WalletTx[]>(WALLET.history);

  const value = useMemo<Ctx>(() => {
    const creditOf = (driverId: string) => {
      const c = credits[driverId] ?? { balance: 0, held: 0 };
      return { ...c, available: Math.max(0, c.balance - c.held) };
    };
    const addTx = (tx: Omit<WalletTx, 'id' | 'day'>) => setLedger((prev) => [{ ...tx, id: `tx${Date.now()}${Math.random()}`, day: 'today' }, ...prev]);
    const tripOf = (id: string) => trips.find((t) => t.id === id);

    return {
      trips,
      bookings,
      publishedTripIds,
      driverMode,
      setDriverMode,
      creditOf,
      earnings,
      ledger,
      book: ({ instant, ...b }) => {
        const trip = tripOf(b.tripId);
        if (trip && b.payment === 'cash' && b.fee > 0) {
          // Règle : les frais d'une place en liquide sont réservés sur le crédit du chauffeur dès la réservation.
          if (creditOf(trip.driverId).available < b.fee) throw new InsufficientCreditError('Crédit du chauffeur insuffisant');
          setCredits((prev) => ({ ...prev, [trip.driverId]: { ...prev[trip.driverId], held: prev[trip.driverId].held + b.fee } }));
          if (trip.driverId === ME_DRIVER_ID) {
            addTx({ account: 'credit', kind: 'commission_hold', title: `Frais réservés · ${b.seats} place${b.seats > 1 ? 's' : ''} en liquide`, subtitle: 'Prélevés après le trajet, rendus si annulation', amount: -b.fee });
          }
        }
        const booking: Booking = { ...b, id: `b${Date.now()}`, code: randomCode(), status: instant ? 'confirmed' : 'pending' };
        setBookings((prev) => [booking, ...prev]);
        setTrips((prev) => prev.map((t) => (t.id === b.tripId ? { ...t, seatsLeft: Math.max(0, t.seatsLeft - b.seats) } : t)));
        return booking;
      },
      cancelBooking: (id) => {
        const b = bookings.find((x) => x.id === id);
        if (!b) return;
        const trip = tripOf(b.tripId);
        setBookings((prev) => prev.filter((x) => x.id !== id));
        setTrips((prev) => prev.map((t) => (t.id === b.tripId ? { ...t, seatsLeft: t.seatsLeft + b.seats } : t)));
        if (trip && b.payment === 'cash' && b.fee > 0) {
          setCredits((prev) => ({ ...prev, [trip.driverId]: { ...prev[trip.driverId], held: Math.max(0, prev[trip.driverId].held - b.fee) } }));
          if (trip.driverId === ME_DRIVER_ID) addTx({ account: 'credit', kind: 'commission_release', title: 'Frais rendus · réservation annulée', subtitle: 'Crédit de nouveau disponible', amount: b.fee });
        }
      },
      publishTrip: (t) => {
        const trip: Trip = { ...t, id: `pub${Date.now()}` };
        setTrips((prev) => [...prev, trip]);
        setPublished((prev) => [trip.id, ...prev]);
        return trip;
      },
      topUpCredit: (amount, source, operator) => {
        if (amount <= 0) return;
        if (source === 'earnings') {
          if (amount > earnings) return;
          setEarnings((e) => e - amount);
          addTx({ account: 'earnings', kind: 'withdrawal', title: 'Vers le crédit commissions', subtitle: 'Depuis vos gains', amount: -amount });
        }
        setCredits((prev) => ({ ...prev, [ME_DRIVER_ID]: { ...prev[ME_DRIVER_ID], balance: prev[ME_DRIVER_ID].balance + amount } }));
        addTx({ account: 'credit', kind: 'topup', title: 'Recharge du crédit', subtitle: source === 'earnings' ? 'Depuis vos gains' : (operator ?? 'Mobile Money'), amount });
      },
      withdrawEarnings: () => {
        const amount = earnings;
        if (amount > 0) {
          setEarnings(0);
          addTx({ account: 'earnings', kind: 'withdrawal', title: 'Retrait MTN MoMo', subtitle: 'Simulation', amount: -amount });
        }
        return amount;
      },
    };
  }, [trips, bookings, publishedTripIds, driverMode, credits, earnings, ledger]);

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState doit être utilisé dans AppStateProvider');
  return ctx;
}
