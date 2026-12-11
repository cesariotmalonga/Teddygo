import type { MeetingPoint } from './types';

/**
 * Jeu de départ pour tester la carte. Coordonnées APPROXIMATIVES, toutes « à vérifier ».
 * Le vrai jeu (80 à 120 points) viendra du relevé terrain et sera stocké dans Supabase.
 * `verified: true` ici sert seulement à montrer le badge « Point vérifié » dans les données fictives.
 */
export const COTONOU_SEED: MeetingPoint[] = [
  { id: 'ctn-terminus-godomey', cityId: 'cotonou', name: 'Terminus de Godomey', type: 'gare_routiere', coords: [2.3402, 6.4036], landmark: 'À côté de la station-service, côté Cotonou de la voie.', verified: true, lit: true },
  { id: 'ctn-station-fidjrosse', cityId: 'cotonou', name: 'Station du carrefour Fidjrossè', type: 'station', coords: [2.3622, 6.3594], landmark: 'Devant les pompes, côté vendeuses de pain.', verified: false, lit: true },
  { id: 'ctn-etoile-rouge', cityId: 'cotonou', name: 'Carrefour Étoile Rouge', type: 'carrefour', coords: [2.4105, 6.3723], landmark: 'Côté pharmacie, sous le panneau.', verified: true, lit: true },
  { id: 'ctn-vedoko', cityId: 'cotonou', name: 'Carrefour Vèdoko', type: 'carrefour', coords: [2.3985, 6.3788], landmark: 'Devant la boulangerie.', verified: false },
  { id: 'ctn-cadjehoun', cityId: 'cotonou', name: 'Carrefour Cadjèhoun', type: 'carrefour', coords: [2.3905, 6.3585], landmark: 'Côté aéroport, à l’arrêt des zémidjans.', verified: false },
  { id: 'ctn-saint-michel', cityId: 'cotonou', name: 'Carrefour Saint-Michel', type: 'carrefour', coords: [2.4236, 6.3678], verified: false },
  { id: 'ctn-dantokpa', cityId: 'cotonou', name: 'Marché Dantokpa', type: 'marche', coords: [2.4344, 6.3707], landmark: 'Entrée principale, côté lagune.', verified: false },
  { id: 'ctn-jonquet', cityId: 'cotonou', name: 'Jonquet', type: 'repere', coords: [2.4262, 6.3596], verified: false },
  { id: 'ctn-station-iita', cityId: 'cotonou', name: 'Station IITA', type: 'station', coords: [2.3270, 6.4120], verified: false },
  { id: 'ctn-pk3', cityId: 'cotonou', name: 'PK3 Akpakpa', type: 'repere', coords: [2.4700, 6.3720], verified: false },
];
