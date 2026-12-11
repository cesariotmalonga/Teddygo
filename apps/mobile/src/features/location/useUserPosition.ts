import * as Location from 'expo-location';
import { useCallback, useEffect, useState } from 'react';

type State =
  | { status: 'idle' | 'asking' }
  | { status: 'denied' }
  | { status: 'ok'; coords: [number, number] };

/** Position GPS du téléphone (gratuit, aucune API externe). */
export function useUserPosition() {
  const [state, setState] = useState<State>({ status: 'idle' });

  const request = useCallback(async () => {
    try {
      setState({ status: 'asking' });
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return setState({ status: 'denied' });
      // Dernière position connue d'abord (instantané, marche avec un GPS lent), puis position fraîche.
      const last = await Location.getLastKnownPositionAsync();
      if (last) setState({ status: 'ok', coords: [last.coords.longitude, last.coords.latitude] });
      const fresh = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setState({ status: 'ok', coords: [fresh.coords.longitude, fresh.coords.latitude] });
    } catch {
      setState((s) => (s.status === 'ok' ? s : { status: 'denied' }));
    }
  }, []);

  useEffect(() => {
    request();
  }, [request]);

  return { ...state, request };
}
