import { DEFAULT_COUNTRY } from './countries';

/**
 * Frais TEDDYGO par place (modèle B du plan) : 100 FCFA en ville, 300 FCFA en interurbain.
 * Le passager paie prix + frais. En Mobile Money, TEDDYGO garde les frais au passage.
 * En liquide, le passager remet tout au chauffeur et les frais sont prélevés sur le
 * crédit commissions prépayé du chauffeur (règle décidée par César le 11 décembre 2026).
 * Mettre à false pour retirer les frais partout.
 */
export const BOOKING_FEE_ENABLED = true;

export function bookingFee(kind: 'urban' | 'intercity' = 'urban') {
  return BOOKING_FEE_ENABLED ? DEFAULT_COUNTRY.bookingFee[kind] : 0;
}

/** Commission due pour `seats` places réservées. */
export function commissionFor(seats: number, kind: 'urban' | 'intercity' = 'urban') {
  return bookingFee(kind) * seats;
}

/** Crédit commissions du chauffeur : recharge en Mobile Money, montants proposés. */
export const CREDIT_TOPUP_OPTIONS = [1000, 2000, 5000];
export const CREDIT_MIN_TOPUP = 1000;
/** Crédit offert à l'inscription d'un chauffeur (10 places en ville), pour lever la barrière du départ. */
export const CREDIT_WELCOME = 1000;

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
