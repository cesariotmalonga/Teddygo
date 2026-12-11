/**
 * Configuration multi-pays. Plus tard, cette config vient de la table `countries`
 * de Supabase ; elle reste ici en dur comme valeur de secours hors ligne.
 * Montants en entiers, dans la monnaie du pays (XOF n'a pas de centimes).
 */
export type PaymentMethod = 'cash' | 'mobile_money';

export type CityConfig = {
  id: string;
  name: string;
  center: [lng: number, lat: number];
  zoom: number;
};

export type CountryConfig = {
  code: string; // ISO 3166-1 alpha-2
  name: string;
  currency: 'XOF' | 'NGN' | 'GHS' | 'KES';
  phonePrefix: string;
  languages: string[];
  payments: PaymentMethod[];
  mobileMoneyOperators: string[];
  bookingFee: { urban: number; intercity: number }; // modèle B, désactivé au lancement
  cities: CityConfig[];
  enabled: boolean;
};

export const COUNTRIES: Record<string, CountryConfig> = {
  BJ: {
    code: 'BJ',
    name: 'Bénin',
    currency: 'XOF',
    phonePrefix: '+229',
    languages: ['fr'],
    payments: ['cash'],
    mobileMoneyOperators: ['MTN MoMo', 'Moov Money', 'Celtiis Cash'],
    bookingFee: { urban: 100, intercity: 300 },
    cities: [{ id: 'cotonou', name: 'Cotonou', center: [2.4183, 6.3654], zoom: 12 }],
    enabled: true,
  },
  CI: {
    code: 'CI',
    name: "Côte d'Ivoire",
    currency: 'XOF',
    phonePrefix: '+225',
    languages: ['fr'],
    payments: ['cash'],
    mobileMoneyOperators: ['Orange Money', 'MTN MoMo', 'Moov Money', 'Wave'],
    bookingFee: { urban: 100, intercity: 300 },
    cities: [{ id: 'abidjan', name: 'Abidjan', center: [-4.0083, 5.36], zoom: 11 }],
    enabled: false,
  },
};

export const DEFAULT_COUNTRY = COUNTRIES.BJ;
export const DEFAULT_CITY = DEFAULT_COUNTRY.cities[0];

export function formatMoney(amount: number, currency: CountryConfig['currency'], locale = 'fr-FR') {
  return new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);
}
