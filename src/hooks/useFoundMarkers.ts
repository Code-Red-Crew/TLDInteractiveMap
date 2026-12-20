import { FOUND_MARKERS_KEY } from '../constants/storage';
import { foundMarkersSchema, withMarkerToggled, withoutRegion } from '../utils/foundMarkers';
import { createStoredValue } from './createStoredValue';

const stored = createStoredValue(FOUND_MARKERS_KEY, foundMarkersSchema, {});

function toggleFound(regionId: string, markerId: string) {
  stored.update((found) => withMarkerToggled(found, regionId, markerId));
}

function resetFound(regionId: string) {
  stored.update((found) => withoutRegion(found, regionId));
}

/** The markers the player has found. The functions stay the same between renders. */
export function useFoundMarkers() {
  return { found: stored.useValue(), isSaved: stored.useIsSaved(), toggleFound, resetFound };
}
