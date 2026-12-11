import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';

import { AppText } from '@/components/ui';
import { POINT_ICON } from '@/features/meeting-points/pointIcon';
import { brand, fontFamily } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import type { MapViewProps } from './types';

/**
 * Aperçu de carte dessiné (sans tuiles), utilisé dans Expo Go et sur le web où MapLibre
 * n'existe pas. Positions relatives réelles, fond stylisé : océan au sud, lac Nokoué au nord-est.
 */
const BOUNDS = { west: 2.315, east: 2.48, south: 6.335, north: 6.425 };
const ROADS: [number, number][][] = [
  // Route de Godomey → Vèdoko → Étoile Rouge → Saint-Michel → Dantokpa
  [[2.3270, 6.4120], [2.3402, 6.4036], [2.3700, 6.3900], [2.3985, 6.3788], [2.4105, 6.3723], [2.4236, 6.3678], [2.4344, 6.3707], [2.4700, 6.3720]],
  // Route des pêches / Fidjrossè → Cadjèhoun → Jonquet → Ganhi
  [[2.3300, 6.3560], [2.3622, 6.3594], [2.3905, 6.3585], [2.4105, 6.3590], [2.4262, 6.3596], [2.4300, 6.3540]],
  // Fidjrossè ↔ Vèdoko
  [[2.3622, 6.3594], [2.3750, 6.3700], [2.3985, 6.3788]],
  // Cadjèhoun ↔ Étoile Rouge
  [[2.3905, 6.3585], [2.4105, 6.3723]],
];
const COAST: [number, number][] = [[2.30, 6.3500], [2.36, 6.3520], [2.40, 6.3500], [2.43, 6.3470], [2.46, 6.3450], [2.50, 6.3440]];
const LAKE: [number, number][] = [[2.405, 6.43], [2.415, 6.405], [2.432, 6.39], [2.445, 6.375], [2.45, 6.36], [2.47, 6.38], [2.49, 6.40], [2.49, 6.43]];

export default function SchematicMap({ points, selectedId, onSelectPoint, user, route, hideLabels, center }: MapViewProps) {
  const { colors } = useTheme();
  const [size, setSize] = useState({ w: 0, h: 0 });
  const onLayout = (e: LayoutChangeEvent) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });

  // Projection équirectangulaire, cadrée sur Cotonou et centrée sur `center` quand la vue est étroite.
  const project = useMemo(() => {
    const { w, h } = size;
    const lngSpan = BOUNDS.east - BOUNDS.west;
    const latSpan = BOUNDS.north - BOUNDS.south;
    // Toute la largeur de la ville tient à l'écran, avec un léger zoom (×1,6).
    const scale = Math.min(w / lngSpan, h / latSpan) * 1.6;
    const clamp = (c: number, lo: number, hi: number, view: number) =>
      view >= hi - lo ? (lo + hi) / 2 : Math.min(Math.max(c, lo + view / 2), hi - view / 2);
    const cx = clamp(center[0], BOUNDS.west, BOUNDS.east, w / scale);
    const cy = clamp(center[1], BOUNDS.south, BOUNDS.north, h / scale);
    return ([lng, lat]: [number, number]) => ({ x: w / 2 + (lng - cx) * scale, y: h / 2 - (lat - cy) * scale });
  }, [size, center]);

  const path = (pts: [number, number][]) => pts.map((p, i) => `${i ? 'L' : 'M'}${project(p).x.toFixed(1)},${project(p).y.toFixed(1)}`).join(' ');
  const coastPath = `${path(COAST)} L${size.w + 50},${size.h + 50} L-50,${size.h + 50} Z`;

  return (
    <Pressable style={StyleSheet.absoluteFill} onLayout={onLayout} onPress={() => onSelectPoint?.(null)} accessible={false}>
      {size.w > 0 ? (
        <>
          <Svg width={size.w} height={size.h}>
            <Rect x={0} y={0} width={size.w} height={size.h} fill={colors.mapLand} />
            <Path d={coastPath} fill={colors.mapWater} />
            <Path d={`${path(LAKE)} Z`} fill={colors.mapWater} />
            {ROADS.map((r, i) => (
              <Path key={`e${i}`} d={path(r)} stroke={colors.border} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            ))}
            {ROADS.map((r, i) => (
              <Path key={`r${i}`} d={path(r)} stroke={i === 0 ? colors.mapRoadMain : colors.mapRoad} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            ))}
            {route ? (
              <Line
                x1={project(route.from).x}
                y1={project(route.from).y}
                x2={project(route.to).x}
                y2={project(route.to).y}
                stroke={colors.info}
                strokeWidth={5}
                strokeLinecap="round"
              />
            ) : null}
            {route ? <Rect x={project(route.to).x - 9} y={project(route.to).y - 9} width={18} height={18} rx={4} fill={brand.green} stroke="#fff" strokeWidth={3} /> : null}
            {user ? (
              <>
                <Circle cx={project(user).x} cy={project(user).y} r={22} fill={brand.blue} opacity={0.18} />
                <Circle cx={project(user).x} cy={project(user).y} r={8} fill={brand.blue} stroke="#fff" strokeWidth={3} />
              </>
            ) : null}
          </Svg>
          {points.map((p) => {
            const { x, y } = project(p.coords);
            if (x < -20 || y < -20 || x > size.w + 20 || y > size.h + 20) return null;
            const selected = p.id === selectedId;
            const d = selected ? 44 : 32;
            const I = POINT_ICON[p.type];
            return (
              <View key={p.id} style={[styles.pinWrap, { left: x - 60, top: y - d / 2 }]} pointerEvents="box-none">
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={p.name}
                  onPress={() => onSelectPoint?.(p.id)}
                  hitSlop={8}
                  style={[
                    styles.pin,
                    {
                      width: d,
                      height: d,
                      borderRadius: d / 2,
                      backgroundColor: selected ? brand.green : p.verified ? colors.surface : colors.surface,
                      borderColor: p.verified ? brand.green : brand.blue,
                    },
                  ]}>
                  <I size={selected ? 22 : 16} color={selected ? brand.ink : p.verified ? colors.green : colors.info} />
                </Pressable>
                {hideLabels ? null : (
                  <AppText numberOfLines={2} style={[styles.label, { color: colors.text, textShadowColor: colors.background }]}>
                    {p.name}
                  </AppText>
                )}
              </View>
            );
          })}
        </>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pinWrap: { position: 'absolute', width: 120, alignItems: 'center' },
  pin: { borderWidth: 2.5, alignItems: 'center', justifyContent: 'center', elevation: 3, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } },
  label: { fontFamily: fontFamily.bold, fontSize: 11, textAlign: 'center', marginTop: 2, textShadowRadius: 3, textShadowOffset: { width: 0, height: 0 } },
});
