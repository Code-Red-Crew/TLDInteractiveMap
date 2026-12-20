import { MARKER_PARAM, REGION_PARAM } from '../constants/url';
import type { Marker, Region } from '../data/schema';

interface Selection {
  region: Region;
  marker?: Marker;
}

/**
 * Finds what the query string of the address points to. Unknown ids are ignored:
 * the first region is used instead, or no marker. Undefined only without regions.
 */
export function findSelection(search: string, regions: readonly Region[]): Selection | undefined {
  const params = new URLSearchParams(search);
  const linked = regions.find(({ id }) => id === params.get(REGION_PARAM));
  const region = linked ?? regions[0];

  return (
    region && {
      region,
      marker: linked?.markers.find(({ id }) => id === params.get(MARKER_PARAM)),
    }
  );
}

/** The query string that `findSelection` reads. */
export function selectionSearch(regionId: string, markerId?: string): string {
  const params = new URLSearchParams({ [REGION_PARAM]: regionId });
  if (markerId) params.set(MARKER_PARAM, markerId);
  return `?${params}`;
}
