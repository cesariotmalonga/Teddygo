import { DEFAULT_COUNTRY } from './countries';

/**
 * Frais de réservation (modèle B du plan) : 100 FCFA en ville, 300 FCFA en interurbain.
 * Gardés tant que César n'a pas décidé autrement ; mettre à false pour les retirer partout.
 */
export const BOOKING_FEE_ENABLED = true;

export function bookingFee(kind: 'urban' | 'intercity' = 'urban') {
  return BOOKING_FEE_ENABLED ? DEFAULT_COUNTRY.bookingFee[kind] : 0;
}

/** Prix conseillé par place : 50 FCFA par km de route, arrondi à 50, minimum 200. */
export const PRICE_PER_KM = 50;
export function suggestedPrice(km: number) {
  return Math.max(200, Math.round((km * PRICE_PER_KM) / 50) * 50);
}
/** Fourchette autorisée autour du prix conseillé. */
export function priceRange(km: number) {
  const p = suggestedPrice(km);
  return { min: Math.max(100, p - 200), max: p + 200, suggested: p };
}
