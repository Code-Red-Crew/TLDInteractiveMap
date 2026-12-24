import { regions } from '../data/regions';
import type { Connection, Marker } from '../data/schema';
import { FLOOR_PARAM, ITEM_PARAM, LAYOUT_PARAM, MARKER_PARAM } from '../constants/url';
import { arrivalExit } from '../utils/connections';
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

const clearMarker = () => clearFrom(MARKER_PARAM, FLOOR_PARAM, ITEM_PARAM, LAYOUT_PARAM);
/** Goes back out to the map, where the building is still open. */
const leaveBuilding = () => clearFrom(FLOOR_PARAM, ITEM_PARAM, LAYOUT_PARAM);
const clearItem = () => clearFrom(ITEM_PARAM);

/** Goes through a door on a plan, to where it comes out. */
function goThrough(regionId: string, door: Marker) {
  if (!door.opens) return leaveBuilding();
  const { place, spot } = door.opens;
  select(place?.region ?? regionId, place?.marker ?? buildingIdOf(door.id), spot);
}

/** Goes to the world map. */
const openWorld = () => setUrlSearch('');

/** Opens the region behind an exit, where the player comes out. */
export function followExit(fromRegionId: string, connection: Connection) {
  const exits = regions.find(({ id }) => id === connection.region)?.exits ?? [];
  select(connection.region, arrivalExit(fromRegionId, connection, exits)?.id);
}

/** Functions to change what the address points to. They are always the same ones. */
export const selectionActions = {
  select,
  clearMarker,
  leaveBuilding,
  clearItem,
  goThrough,
  openWorld,
};
