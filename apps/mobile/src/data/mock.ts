/**
 * DONNÉES FICTIVES pour tester l'interface sans base de données.
 * Noms, plaques, prix, notes et montants sont inventés. Ils seront remplacés par Supabase.
 */
import { COTONOU_SEED } from '@/features/meeting-points/seed-cotonou';
import type { Driver, DriverCredit, Place, Review, Trip, WalletTx } from './types';

export const ME = {
  firstName: 'César',
  level: 'Nouveau' as const,
  rating: 4.9,
  trips: 12,
  cancelRate: 0,
  reviews: 3,
  /** Position de secours quand le GPS est refusé ou indisponible (Fidjrossè). */
  fallbackPosition: [2.3655, 6.3588] as [number, number],
  fallbackPositionLabel: 'Fidjrossè',
  momoOperator: 'MTN MoMo',
  momoNumber: '97 12 34 56',
};

export const MEETING_POINTS = COTONOU_SEED;

export const PLACES: Place[] = [
  { id: 'ganhi-centre', name: 'Ganhi · centre-ville', detail: 'Devant la poste centrale', area: 'Cotonou', coords: [2.4295, 6.3545] },
  { id: 'ganhi-poste', name: 'Ganhi · poste centrale', detail: 'Parvis de la poste', area: 'Cotonou', coords: [2.4300, 6.3540] },
  { id: 'jonquet', name: 'Jonquet', detail: 'Rue des banques', area: 'Cotonou', coords: [2.4262, 6.3596] },
  { id: 'uac', name: "Campus de l'UAC", detail: 'Entrée principale', area: 'Abomey-Calavi', coords: [2.3410, 6.4180] },
  { id: 'dantokpa', name: 'Marché Dantokpa', detail: 'Entrée principale', area: 'Cotonou', coords: [2.4344, 6.3707] },
  { id: 'cadjehoun', name: 'Cadjèhoun', detail: 'Carrefour de l’aéroport', area: 'Cotonou', coords: [2.3905, 6.3585] },
  { id: 'akpakpa', name: 'Akpakpa · PK3', detail: 'Station PK3', area: 'Cotonou', coords: [2.4700, 6.3720] },
];

export const DRIVERS: Driver[] = [
  { id: 'koffi', name: 'Koffi A.', level: 'Confirmé', rating: 4.8, reviewsCount: 98, trips: 126, cancelRate: 2, memberSince: 2025, car: { model: 'Toyota Corolla', color: 'grise', plate: 'AB 1234 RB', seats: 4, aircon: true }, verified: ['Identité', 'Permis', 'Carte grise', 'Assurance', 'Visite technique', 'Téléphone'] },
  { id: 'aicha', name: 'Aïcha D.', level: 'Expert', rating: 4.9, reviewsCount: 211, trips: 304, cancelRate: 1, memberSince: 2025, car: { model: 'Hyundai i10', color: 'blanche', plate: 'BC 5521 RB', seats: 3, aircon: true }, verified: ['Identité', 'Permis', 'Carte grise', 'Assurance', 'Téléphone'] },
  { id: 'serge', name: 'Serge H.', level: 'Nouveau', rating: 4.6, reviewsCount: 7, trips: 9, cancelRate: 0, memberSince: 2026, car: { model: 'Toyota Yaris', color: 'rouge', plate: 'AA 7310 RB', seats: 4, aircon: false }, verified: ['Identité', 'Permis', 'Téléphone'] },
  { id: 'mireille', name: 'Mireille K.', level: 'Confirmé', rating: 4.7, reviewsCount: 41, trips: 58, cancelRate: 3, memberSince: 2025, car: { model: 'Kia Picanto', color: 'bleue', plate: 'BD 0942 RB', seats: 3, aircon: true }, verified: ['Identité', 'Permis', 'Carte grise', 'Assurance', 'Téléphone'] },
];

export const REVIEWS: Review[] = [
  { id: 'r1', author: 'Fatou B.', when: 'Il y a 2 jours', text: 'Ponctuel, conduite tranquille, il attend bien au terminus.', rating: 5, tags: ['Ponctuel', 'Conduite prudente'] },
  { id: 'r2', author: 'Mathieu G.', when: 'La semaine dernière', text: 'Trajet agréable, voiture propre.', rating: 5, tags: ['Voiture propre'] },
  { id: 'r3', author: 'Sika A.', when: 'Il y a 3 semaines', text: 'Bonne ambiance, il a déposé tout le monde à l’heure.', rating: 4, tags: ['Ponctuel'] },
];

/** Date de demain à l'heure donnée (les trajets fictifs ont toujours lieu demain). */
function tomorrowAt(h: number, m: number) {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(h, m, 0, 0);
  return d;
}

const T = (t: Omit<Trip, 'departure'> & { at: [number, number] }): Trip => {
  const { at, ...rest } = t;
  return { ...rest, departure: tomorrowAt(at[0], at[1]) };
};

export const TRIPS: Trip[] = [
  T({ id: 't1', driverId: 'koffi', fromPointId: 'ctn-terminus-godomey', toPlaceId: 'ganhi-centre', at: [6, 30], durationMin: 45, price: 700, seatsLeft: 2, instant: true, mobileMoney: true, luggage: '1 bagage moyen', nonSmoking: true, pets: false }),
  T({ id: 't2', driverId: 'aicha', fromPointId: 'ctn-terminus-godomey', toPlaceId: 'jonquet', at: [7, 0], durationMin: 50, price: 600, seatsLeft: 1, instant: false, mobileMoney: true, womenOnly: true, luggage: '1 petit bagage', nonSmoking: true, pets: false }),
  T({ id: 't3', driverId: 'serge', fromPointId: 'ctn-etoile-rouge', toPlaceId: 'ganhi-poste', at: [6, 45], durationMin: 25, price: 500, seatsLeft: 3, instant: false, mobileMoney: false, luggage: '1 bagage moyen', nonSmoking: true, pets: true }),
  T({ id: 't4', driverId: 'mireille', fromPointId: 'ctn-station-fidjrosse', toPlaceId: 'ganhi-centre', at: [7, 15], durationMin: 35, price: 600, seatsLeft: 2, instant: true, mobileMoney: true, luggage: '1 bagage moyen', nonSmoking: true, pets: false }),
  T({ id: 't5', driverId: 'koffi', fromPointId: 'ctn-cadjehoun', toPlaceId: 'dantokpa', at: [8, 0], durationMin: 25, price: 500, seatsLeft: 3, instant: true, mobileMoney: true, luggage: '2 bagages', nonSmoking: true, pets: false }),
  T({ id: 't6', driverId: 'aicha', fromPointId: 'ctn-etoile-rouge', toPlaceId: 'uac', at: [7, 30], durationMin: 40, price: 600, seatsLeft: 2, instant: true, mobileMoney: true, luggage: '1 bagage moyen', nonSmoking: true, pets: false }),
  T({ id: 't7', driverId: 'serge', fromPointId: 'ctn-vedoko', toPlaceId: 'uac', at: [6, 50], durationMin: 35, price: 500, seatsLeft: 2, instant: false, mobileMoney: false, luggage: '1 petit bagage', nonSmoking: false, pets: false }),
  T({ id: 't8', driverId: 'mireille', fromPointId: 'ctn-dantokpa', toPlaceId: 'akpakpa', at: [9, 0], durationMin: 20, price: 400, seatsLeft: 3, instant: true, mobileMoney: true, luggage: '2 bagages', nonSmoking: true, pets: true }),
  T({ id: 't9', driverId: 'koffi', fromPointId: 'ctn-station-fidjrosse', toPlaceId: 'cadjehoun', at: [8, 30], durationMin: 15, price: 300, seatsLeft: 3, instant: true, mobileMoney: true, luggage: '1 bagage moyen', nonSmoking: true, pets: false }),
  T({ id: 't10', driverId: 'mireille', fromPointId: 'ctn-terminus-godomey', toPlaceId: 'dantokpa', at: [7, 45], durationMin: 50, price: 700, seatsLeft: 1, instant: false, mobileMoney: true, luggage: '2 bagages', nonSmoking: true, pets: false }),
];

/** Nombre de départs du jour par point (fictif, affiché sur la carte et l'accueil). */
export const DEPARTURES_TODAY: Record<string, number> = {
  'ctn-terminus-godomey': 8,
  'ctn-station-fidjrosse': 2,
  'ctn-etoile-rouge': 14,
  'ctn-vedoko': 5,
  'ctn-cadjehoun': 6,
  'ctn-saint-michel': 4,
  'ctn-dantokpa': 11,
  'ctn-jonquet': 3,
  'ctn-station-iita': 2,
  'ctn-pk3': 4,
};

/**
 * Crédit commissions de départ par chauffeur (fictif). Koffi = le chauffeur « moi » du portefeuille.
 * Mireille n'a plus de crédit : ses trajets ne se réservent qu'en Mobile Money.
 * Serge n'a que 100 FCFA : une seule place réservable en liquide.
 */
export const INITIAL_CREDITS: Record<string, DriverCredit> = {
  koffi: { balance: 1500, held: 0 },
  aicha: { balance: 3000, held: 0 },
  serge: { balance: 100, held: 0 },
  mireille: { balance: 0, held: 0 },
};

/** Le chauffeur dont on affiche le portefeuille dans la version d'essai. */
export const ME_DRIVER_ID = 'koffi';

export const WALLET = {
  balance: 24500,
  pending: 2100,
  earnedThisMonth: 68400,
  payoutTo: 'MTN MoMo ··· 56',
  pendingTx: [
    { id: 'p1', day: 'today', kind: 'trip_momo', title: 'Godomey → Ganhi', subtitle: 'Demain 06:30 · 3 passagers · versé après le trajet', amount: 2100 },
  ] satisfies WalletTx[],
  history: [
    { id: 'w1', day: 'today', kind: 'trip_momo', title: 'Godomey → Ganhi', subtitle: '3 passagers · Mobile Money', amount: 2100 },
    { id: 'w2', day: 'today', kind: 'trip_cash', title: 'Godomey → Ganhi', subtitle: '1 passager · payé en liquide', amount: 700 },
    { id: 'w2c', day: 'today', account: 'credit', kind: 'commission', title: 'Frais TEDDYGO · 1 place en liquide', subtitle: 'Prélevé sur le crédit commissions', amount: -100 },
    { id: 'w3', day: 'today', kind: 'withdrawal', title: 'Retrait MTN MoMo', subtitle: 'Reçu en 3 min', amount: -20000 },
    { id: 'w4', day: 'yesterday', kind: 'trip_momo', title: 'Ganhi → Godomey', subtitle: '2 passagers · Mobile Money', amount: 1400 },
    { id: 'w5', day: 'yesterday', account: 'credit', kind: 'topup', title: 'Recharge du crédit', subtitle: 'MTN MoMo', amount: 1000 },
  ] satisfies WalletTx[],
};

export const pointById = (id: string) => MEETING_POINTS.find((p) => p.id === id);
export const placeById = (id: string) => PLACES.find((p) => p.id === id);
export const driverById = (id: string) => DRIVERS.find((d) => d.id === id);
