import * as z from 'zod';
import { toggled } from './toggled';

/** Ids of the found markers, by region id. */
export const foundMarkersSchema = z.record(z.string(), z.array(z.string()));

export type FoundMarkers = Readonly<z.infer<typeof foundMarkersSchema>>;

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
