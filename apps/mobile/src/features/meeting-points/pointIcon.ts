import { Bus, CircleDot, Fuel, Landmark, Store, type LucideIcon } from 'lucide-react-native';

import type { MeetingPointType } from './types';

export const POINT_ICON: Record<MeetingPointType, LucideIcon> = {
  gare_routiere: Bus,
  carrefour: CircleDot,
  station: Fuel,
  marche: Store,
  repere: Landmark,
};
