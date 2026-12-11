/** Formats français écrits à la main : identiques sur iOS, Android et web, sans dépendre d'Intl. */
const DAYS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const DAYS_SHORT = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const MONTHS_SHORT = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

/** 24500 → « 24 500 » (espace insécable fine). */
export function formatNumber(n: number) {
  const s = Math.round(Math.abs(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return n < 0 ? `− ${s}` : s;
}

/** 700 → « 700 FCFA ». */
export function fcfa(n: number) {
  return `${formatNumber(n)} FCFA`;
}

export function hhmm(d: Date) {
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function startOfDay(d: Date) {
  const c = new Date(d);
  c.setHours(0, 0, 0, 0);
  return c;
}

export function dayDiff(d: Date, now = new Date()) {
  return Math.round((startOfDay(d).getTime() - startOfDay(now).getTime()) / 86_400_000);
}

/** « Aujourd'hui », « Demain » ou « ven. 12 déc. » */
export function relativeDay(d: Date, now = new Date()) {
  const diff = dayDiff(d, now);
  if (diff === 0) return "Aujourd'hui";
  if (diff === 1) return 'Demain';
  if (diff === -1) return 'Hier';
  return `${DAYS_SHORT[d.getDay()]} ${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
}

/** « Demain, ven. 12 déc. » */
export function longDay(d: Date, now = new Date()) {
  const base = `${DAYS_SHORT[d.getDay()]} ${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`;
  const diff = dayDiff(d, now);
  if (diff === 0) return `Aujourd'hui, ${base}`;
  if (diff === 1) return `Demain, ${base}`;
  return base.charAt(0).toUpperCase() + base.slice(1);
}

/** « jeudi 11 décembre » */
export function fullDate(d: Date) {
  return `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

export function monthName(d: Date) {
  return MONTHS[d.getMonth()];
}

/** 650 → « 650 m », 2100 → « 2,1 km » */
export function distance(km: number) {
  if (km < 1) return `${Math.round((km * 1000) / 10) * 10} m`;
  return `${km.toFixed(1).replace('.', ',')} km`;
}

/** Marche à 5 km/h. */
export function walkMinutes(km: number) {
  return Math.max(1, Math.round((km / 5) * 60));
}

export function plural(n: number, one: string, many: string) {
  return `${n} ${n > 1 ? many : one}`;
}
