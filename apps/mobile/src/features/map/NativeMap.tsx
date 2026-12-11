import { Camera, GeoJSONSource, Layer, Map, UserLocation, type CameraRef } from '@maplibre/maplibre-react-native';
import { useEffect, useMemo, useRef } from 'react';
import { StyleSheet } from 'react-native';

import { MAP_STYLE } from '@/config/map';
import { toFeatureCollection } from '@/features/meeting-points/meetingPointsGeoJSON';
import { brand } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import type { MapViewProps } from './types';

/**
 * Vraie carte : MapLibre + OpenFreeMap (gratuit, sans clé). Ne marche que dans une version
 * installée de l'app (build de développement), pas dans Expo Go ni sur le web.
 * Les points sont dessinés en couches (rapide même avec des centaines de points).
 * Vert = vérifié sur le terrain, bleu = à vérifier.
 */
export default function NativeMap({ points, selectedId, onSelectPoint, center, zoom, user, route, hideLabels }: MapViewProps) {
  const { scheme, colors } = useTheme();
  const data = useMemo(() => toFeatureCollection(points), [points]);
  const camera = useRef<CameraRef>(null);
  const routeData = useMemo<GeoJSON.FeatureCollection<GeoJSON.LineString>>(
    () => ({
      type: 'FeatureCollection',
      features: route ? [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: [route.from, route.to] } }] : [],
    }),
    [route],
  );

  useEffect(() => {
    const p = points.find((x) => x.id === selectedId);
    if (p) camera.current?.easeTo({ center: p.coords, duration: 400 });
  }, [selectedId, points]);

  return (
    <Map style={StyleSheet.absoluteFill} mapStyle={MAP_STYLE[scheme]} onPress={() => onSelectPoint?.(null)}>
      <Camera ref={camera} initialViewState={{ center, zoom }} />
      {route ? (
        <GeoJSONSource id="route" data={routeData}>
          <Layer id="route-line" type="line" paint={{ 'line-color': colors.info, 'line-width': 5 }} layout={{ 'line-cap': 'round' }} />
        </GeoJSONSource>
      ) : null}
      <GeoJSONSource
        id="meeting-points"
        data={data}
        hitbox={{ top: 12, right: 12, bottom: 12, left: 12 }}
        onPress={(e) => {
          const id = e.nativeEvent.features[0]?.properties?.id;
          if (typeof id === 'string') onSelectPoint?.(id);
        }}>
        <Layer id="meeting-points-halo" type="circle" paint={{ 'circle-radius': 14, 'circle-color': colors.background, 'circle-opacity': 0.9 }} />
        <Layer
          id="meeting-points-dot"
          type="circle"
          paint={{
            'circle-radius': ['case', ['==', ['get', 'id'], selectedId ?? ''], 13, 9],
            'circle-color': ['case', ['get', 'verified'], brand.green, brand.blue],
            'circle-stroke-width': 2,
            'circle-stroke-color': brand.ink,
          }}
        />
        {hideLabels ? null : (
          <Layer
            id="meeting-points-label"
            type="symbol"
            layout={{ 'text-field': ['get', 'name'], 'text-size': 12, 'text-offset': [0, 1.6], 'text-anchor': 'top', 'text-optional': true }}
            paint={{ 'text-color': colors.text, 'text-halo-color': colors.background, 'text-halo-width': 1.5 }}
          />
        )}
      </GeoJSONSource>
      {user ? <UserLocation /> : null}
    </Map>
  );
}
