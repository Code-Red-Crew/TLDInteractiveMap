import type { FoundMarkers } from '../data/progress';
import { indoorId } from './interiors';
import { toggled } from './toggled';

export function withMarkerToggled(
  found: FoundMarkers,
  regionId: string,
  markerId: string,
): FoundMarkers {
  return { ...found, [regionId]: [...toggled(new Set(found[regionId]), [markerId])] };
}

export function withMarkersFound(
  found: FoundMarkers,
  regionId: string,
  markerIds: readonly string[],
): FoundMarkers {
  return { ...found, [regionId]: [...new Set([...(found[regionId] ?? []), ...markerIds])] };
}

/** Forgets what was found inside one building. */
export function withoutBuilding(
  found: FoundMarkers,
  regionId: string,
  buildingId: string,
): FoundMarkers {
  const inside = indoorId(buildingId, '');
  return { ...found, [regionId]: (found[regionId] ?? []).filter((id) => !id.startsWith(inside)) };
}

export function withoutRegion(found: FoundMarkers, regionId: string): FoundMarkers {
  return Object.fromEntries(Object.entries(found).filter(([id]) => id !== regionId));
}
