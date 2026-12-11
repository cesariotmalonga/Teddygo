import type { LucideIcon } from 'lucide-react-native';

type Props = { icon: LucideIcon; size?: number; color: string; filled?: boolean; strokeWidth?: number };

/** Icônes Lucide (les mêmes que dans les maquettes). */
export function Icon({ icon: I, size = 22, color, filled, strokeWidth = 2 }: Props) {
  return <I size={size} color={color} strokeWidth={strokeWidth} fill={filled ? color : 'none'} fillOpacity={filled ? 0.18 : 0} />;
}
