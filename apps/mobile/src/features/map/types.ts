import type { MeetingPoint } from '@/features/meeting-points/types';

export type MapViewProps = {
  points: MeetingPoint[];
  selectedId?: string | null;
  onSelectPoint?: (id: string | null) => void;
  center: [number, number];
  zoom: number;
  /** Position de l'utilisateur (point bleu). */
  user?: [number, number] | null;
  /** Tracé simple départ → arrivée (écran détail du trajet). */
  route?: { from: [number, number]; to: [number, number] } | null;
  /** Masque les noms des points (petites cartes). */
  hideLabels?: boolean;
};
