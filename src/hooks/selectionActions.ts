import type { Marker } from '../data/schema';
import { FLOOR_PARAM, ITEM_PARAM, MARKER_PARAM } from '../constants/url';
import { buildingIdOf } from '../utils/interiors';
import { selectionSearch, type IndoorSpot } from '../utils/selection';
import { setUrlSearch } from './useUrlSearch';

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

/** Functions to change what the address points to. They are always the same ones. */
/** Goes through a door on a plan, to where it comes out. */
function goThrough(regionId: string, door: Marker) {
  if (!door.opens) return leaveBuilding();
  const { place, spot } = door.opens;
  select(place?.region ?? regionId, place?.marker ?? buildingIdOf(door.id), spot);
}

export const selectionActions = { select, clearMarker, leaveBuilding, clearItem, goThrough };
