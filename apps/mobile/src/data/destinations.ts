import { MEETING_POINTS, PLACES } from './mock';

export type Destination = { id: string; name: string; area: string; coords: [number, number] };

/** Toutes les destinations proposées dans la recherche : lieux connus + points de rassemblement. */
export const DESTINATIONS: Destination[] = [
  ...PLACES.map((p) => ({ id: p.id, name: p.name, area: p.area, coords: p.coords })),
  ...MEETING_POINTS.filter((m) => !PLACES.some((p) => p.name === m.name)).map((m) => ({ id: m.id, name: m.name, area: 'Cotonou', coords: m.coords })),
];

export const destinationById = (id?: string) => DESTINATIONS.find((d) => d.id === id);

/** Recherche sans accents ni majuscules : « cadjehoun » trouve « Cadjèhoun ». */
export function normalize(s: string) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

export function searchDestinations(q: string) {
  const n = normalize(q);
  if (!n) return [];
  return DESTINATIONS.filter((d) => normalize(`${d.name} ${d.area}`).includes(n)).slice(0, 6);
}

export const HISTORY_IDS = ['ganhi-poste', 'uac', 'dantokpa'];
export const FAVORITE_IDS = ['ganhi-centre', 'cadjehoun'];
