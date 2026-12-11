import type { MeetingPoint } from './types';

export function toFeatureCollection(points: MeetingPoint[]): GeoJSON.FeatureCollection<GeoJSON.Point> {
  return {
    type: 'FeatureCollection',
    features: points.map((p) => ({
      type: 'Feature',
      id: p.id,
      geometry: { type: 'Point', coordinates: p.coords },
      properties: { id: p.id, name: p.name, type: p.type, verified: p.verified },
    })),
  };
}
