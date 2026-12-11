import { Camera, GeoJSONSource, Layer, Map, UserLocation } from '@maplibre/maplibre-react-native';
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

import { MAP_STYLE } from '@/config/map';
import { brand } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import { toFeatureCollection } from './meetingPointsGeoJSON';
import type { MeetingPoint } from './types';

type Props = {
  points: MeetingPoint[];
  center: [number, number];
  zoom: number;
  showUser: boolean;
};

/**
 * Carte MapLibre + OpenFreeMap. Les points de rassemblement sont dessinés en couche
 * (rapide même avec des centaines de points sur un Android d'entrée de gamme).
 * Vert = vérifié sur le terrain, bleu = à vérifier.
 */
export function MeetingPointsMap({ points, center, zoom, showUser }: Props) {
  const { scheme, colors } = useTheme();
  const data = useMemo(() => toFeatureCollection(points), [points]);

  return (
    <Map style={StyleSheet.absoluteFill} mapStyle={MAP_STYLE[scheme]}>
      <Camera initialViewState={{ center, zoom }} />
      <GeoJSONSource id="meeting-points" data={data}>
        <Layer
          id="meeting-points-halo"
          type="circle"
          paint={{ 'circle-radius': 14, 'circle-color': colors.background, 'circle-opacity': 0.9 }}
        />
        <Layer
          id="meeting-points-dot"
          type="circle"
          paint={{
            'circle-radius': 9,
            'circle-color': ['case', ['get', 'verified'], brand.green, brand.blue],
            'circle-stroke-width': 2,
            'circle-stroke-color': brand.ink,
          }}
        />
        <Layer
          id="meeting-points-label"
          type="symbol"
          layout={{
            'text-field': ['get', 'name'],
            'text-size': 12,
            'text-offset': [0, 1.6],
            'text-anchor': 'top',
            'text-optional': true,
          }}
          paint={{ 'text-color': colors.text, 'text-halo-color': colors.background, 'text-halo-width': 1.5 }}
        />
      </GeoJSONSource>
      {showUser ? <UserLocation /> : null}
    </Map>
  );
}
