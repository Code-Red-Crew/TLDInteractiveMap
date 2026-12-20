import type { FoundMarkers } from '../data/progress';
import { toggled } from './toggled';

export function withMarkerToggled(
  found: FoundMarkers,
  regionId: string,
  markerId: string,
): FoundMarkers {
  return { ...found, [regionId]: [...toggled(new Set(found[regionId]), [markerId])] };
}

export function withoutRegion(found: FoundMarkers, regionId: string): FoundMarkers {
  return Object.fromEntries(Object.entries(found).filter(([id]) => id !== regionId));
}
