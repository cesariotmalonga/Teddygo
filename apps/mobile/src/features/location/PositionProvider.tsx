import { createContext, useContext, type ReactNode } from 'react';

import { ME } from '@/data/mock';
import { useUserPosition } from './useUserPosition';

type Ctx = {
  /** Position réelle si le GPS est autorisé, sinon position de secours (Fidjrossè). */
  coords: [number, number];
  label: string;
  isReal: boolean;
  status: ReturnType<typeof useUserPosition>['status'];
  request: () => Promise<void>;
};

const PositionContext = createContext<Ctx | null>(null);

/** Demande le GPS une seule fois pour toute l'app. */
export function PositionProvider({ children }: { children: ReactNode }) {
  const pos = useUserPosition();
  const isReal = pos.status === 'ok';
  const value: Ctx = {
    coords: pos.status === 'ok' ? pos.coords : ME.fallbackPosition,
    label: isReal ? 'Ma position' : `Ma position · ${ME.fallbackPositionLabel}`,
    isReal,
    status: pos.status,
    request: pos.request,
  };
  return <PositionContext.Provider value={value}>{children}</PositionContext.Provider>;
}

export function usePosition() {
  const ctx = useContext(PositionContext);
  if (!ctx) throw new Error('usePosition doit être utilisé dans PositionProvider');
  return ctx;
}
