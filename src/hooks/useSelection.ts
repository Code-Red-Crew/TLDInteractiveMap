import { FLOOR_PARAM, ITEM_PARAM, MARKER_PARAM } from '../constants/url';
import type { Interior } from '../data/interiorSchema';
import type { Region } from '../data/schema';
import { findSelection, selectionSearch, type IndoorSpot } from '../utils/selection';
import { setUrlSearch, useUrlSearch } from './useUrlSearch';

function select(regionId: string, markerId?: string, spot?: IndoorSpot) {
  setUrlSearch(selectionSearch(regionId, markerId, spot));
}

/** Removes the first of the parameters and everything that lies deeper. */
function clearFrom(...params: [string, ...string[]]) {
  const search = new URLSearchParams(window.location.search);
  // Without this, closing nothing would still add a step to the browser history.
  if (!search.has(params[0])) return;
  params.forEach((param) => search.delete(param));
  setUrlSearch(`?${search}`);
}

const clearMarker = () => clearFrom(MARKER_PARAM, FLOOR_PARAM, ITEM_PARAM);
/** Goes back out to the map, where the building is still open. */
const leaveBuilding = () => clearFrom(FLOOR_PARAM, ITEM_PARAM);
const clearItem = () => clearFrom(ITEM_PARAM);

/**
 * The region, marker and place inside a building that the address points to, and functions to change them.
 * The functions stay the same between renders.
 */
export function useSelection(regions: readonly Region[], interiors: ReadonlyMap<string, Interior>) {
  const selection = findSelection(useUrlSearch(), regions, interiors);
  return { selection, select, clearMarker, leaveBuilding, clearItem };
}
