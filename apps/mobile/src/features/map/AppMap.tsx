import Constants, { ExecutionEnvironment } from 'expo-constants';
import type { ComponentType } from 'react';
import { Platform } from 'react-native';

import SchematicMap from './SchematicMap';
import type { MapViewProps } from './types';

/**
 * MapLibre a besoin de code natif absent d'Expo Go et du web. Dans ces deux cas on affiche
 * l'aperçu dessiné ; dans l'app installée (build de développement ou de production), la vraie carte.
 */
export const HAS_NATIVE_MAP = Platform.OS !== 'web' && Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;

// eslint-disable-next-line @typescript-eslint/no-require-imports
const Impl: ComponentType<MapViewProps> = HAS_NATIVE_MAP ? require('./NativeMap').default : SchematicMap;

export function AppMap(props: MapViewProps) {
  return <Impl {...props} />;
}
