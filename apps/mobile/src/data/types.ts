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
  total: number;
  fee: number;
};

export type Review = { id: string; author: string; when: string; text: string; rating: number; tags: string[] };

export type WalletTx = {
  id: string;
  day: 'today' | 'yesterday';
  kind: 'trip_momo' | 'trip_cash' | 'withdrawal';
  title: string;
  subtitle: string;
  amount: number;
};
