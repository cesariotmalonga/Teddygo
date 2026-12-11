import type { MeetingPoint } from './types';

/**
 * Jeu de départ pour tester la carte. Coordonnées APPROXIMATIVES, toutes « à vérifier ».
 * Le vrai jeu (80 à 120 points) viendra du relevé terrain et sera stocké dans Supabase.
 */
export const COTONOU_SEED: MeetingPoint[] = [
  { id: 'ctn-dantokpa', cityId: 'cotonou', name: 'Marché Dantokpa', type: 'marche', coords: [2.4344, 6.3707], verified: false },
  { id: 'ctn-etoile-rouge', cityId: 'cotonou', name: 'Carrefour Étoile Rouge', type: 'carrefour', coords: [2.4105, 6.3723], verified: false },
  { id: 'ctn-saint-michel', cityId: 'cotonou', name: 'Carrefour Saint-Michel', type: 'carrefour', coords: [2.4236, 6.3678], verified: false },
  { id: 'ctn-godomey', cityId: 'cotonou', name: 'Carrefour Godomey', type: 'carrefour', coords: [2.3375, 6.4045], verified: false },
  { id: 'ctn-cadjehoun', cityId: 'cotonou', name: 'Carrefour Cadjèhoun', type: 'carrefour', coords: [2.3905, 6.3585], verified: false },
  { id: 'ctn-pk3', cityId: 'cotonou', name: 'PK3 Akpakpa', type: 'repere', coords: [2.4700, 6.3720], verified: false },
];
