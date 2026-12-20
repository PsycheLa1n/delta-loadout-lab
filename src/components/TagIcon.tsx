import {
  Coins,
  Compass,
  Crosshair,
  Focus,
  Layers,
  Radio,
  Route,
  Shield,
  Swords,
  Target,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { TagId } from '../types';

const TAG_ICONS: Record<TagId, LucideIcon> = {
  anchor: Shield,
  entry: Zap,
  cqb: Crosshair,
  midrange: Focus,
  sniper: Target,
  flank: Route,
  support: Radio,
  tactical: Compass,
  budget: Coins,
  duelist: Swords,
  flex: Layers,
};

interface TagIconProps {
  tagId: TagId;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export function TagIcon({ tagId, size = 18, strokeWidth = 1.8, className }: TagIconProps) {
  const Icon = TAG_ICONS[tagId];
  return <Icon size={size} strokeWidth={strokeWidth} className={className} aria-hidden="true" />;
}
