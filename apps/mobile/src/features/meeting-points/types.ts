export type MeetingPointType = 'gare_routiere' | 'carrefour' | 'station' | 'marche' | 'repere';

export type MeetingPoint = {
  id: string;
  cityId: string;
  name: string;
  type: MeetingPointType;
  /** [longitude, latitude] */
  coords: [number, number];
  /** Indication terrain : « devant la pharmacie », « côté zémidjans »… */
  landmark?: string;
  /** false = import OSM ou approximatif, à confirmer sur le terrain. */
  verified: boolean;
  /** Éclairé la nuit (relevé terrain). */
  lit?: boolean;
};
