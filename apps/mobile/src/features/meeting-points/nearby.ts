import { roadDistanceKm } from '@/config/map';
import { MEETING_POINTS } from '@/data/mock';
import type { MeetingPoint } from './types';

export type NearbyPoint = MeetingPoint & { km: number };

/** Points triés du plus proche au plus loin (distance route estimée). */
export function sortByDistance(from: [number, number], points: MeetingPoint[] = MEETING_POINTS): NearbyPoint[] {
  return points.map((p) => ({ ...p, km: roadDistanceKm(from, p.coords) })).sort((a, b) => a.km - b.km);
}
