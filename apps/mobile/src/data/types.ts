export type DriverLevel = 'Nouveau' | 'Confirmé' | 'Expert';

export type Driver = {
  id: string;
  name: string;
  level: DriverLevel;
  rating: number;
  reviewsCount: number;
  trips: number;
  cancelRate: number; // en %
  memberSince: number;
  car: { model: string; color: string; plate: string; seats: number; aircon: boolean };
  verified: string[];
};

/**
 * Crédit commissions prépayé d'un chauffeur. Sert uniquement à payer les frais TEDDYGO des
 * réservations en liquide ; il ne se retire pas. `held` = frais réservés pour des places déjà
 * réservées en liquide et pas encore effectuées. Disponible = balance − held, jamais négatif.
 */
export type DriverCredit = { balance: number; held: number };

export type Place = {
  id: string;
  name: string;
  detail: string; // « Devant la poste centrale »
  area: string; // « Cotonou », « Abomey-Calavi »
  coords: [number, number];
};

export type Trip = {
  id: string;
  driverId: string;
  fromPointId: string;
  toPlaceId: string;
  departure: Date;
  durationMin: number;
  price: number; // FCFA par place
  seatsLeft: number;
  instant: boolean;
  mobileMoney: boolean;
  womenOnly?: boolean;
  luggage: string;
  nonSmoking: boolean;
  pets: boolean;
};

export type PaymentChoice = 'cash' | 'mobile_money';

export type Booking = {
  id: string;
  tripId: string;
  seats: number;
  bags: number;
  payment: PaymentChoice;
  operator?: string;
  phone?: string;
  code: string; // code de prise en charge à donner au conducteur
  status: 'confirmed' | 'pending';
  /** Total payé par le passager (prix × places + frais). */
  total: number;
  /** Frais TEDDYGO de la réservation (frais par place × places). */
  fee: number;
};

export type Review = { id: string; author: string; when: string; text: string; rating: number; tags: string[] };

export type WalletTx = {
  id: string;
  day: 'today' | 'yesterday';
  /** Gains (retirables) ou crédit commissions (prépayé). */
  account?: 'earnings' | 'credit';
  kind: 'trip_momo' | 'trip_cash' | 'withdrawal' | 'topup' | 'commission' | 'commission_hold' | 'commission_release';
  title: string;
  subtitle: string;
  amount: number;
};
