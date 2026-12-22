import { FLOOR_PARAM, ITEM_PARAM, MARKER_PARAM, REGION_PARAM } from '../constants/url';
import type { Interior } from '../data/interiorSchema';
import type { Marker, Region } from '../data/schema';
import { openInside, type Inside } from './interiors';

interface Selection {
  marker?: Marker;
  /** Set when the marker is a building that is open. */
  inside?: Inside;
}

/** A place inside a building, for a link. */
export interface IndoorSpot {
  floorId: string;
  /** Id in the interior's own file. */
  itemId?: string;
}

/** The region that the address points to. Without a known one, the first. Undefined only without regions. */
export function findRegion<R extends { id: string }>(
  search: string,
  regions: readonly R[],
): R | undefined {
  const linkedId = new URLSearchParams(search).get(REGION_PARAM);
  return regions.find(({ id }) => id === linkedId) ?? regions[0];
}

/** Finds what the address points to in the region that `findRegion` gives. Unknown ids are ignored. */
export function findSelection(
  search: string,
  region: Region,
  interiors: ReadonlyMap<string, Interior>,
): Selection {
  const params = new URLSearchParams(search);
  const isLinked = params.get(REGION_PARAM) === region.id;
  const marker = isLinked
    ? region.markers.find(({ id }) => id === params.get(MARKER_PARAM))
    : undefined;
  const interior = marker?.interior === undefined ? undefined : interiors.get(marker.interior);
  const floorId = params.get(FLOOR_PARAM);

  return {
    marker,
    inside:
      marker && interior && floorId !== null
        ? openInside(marker, interior, floorId, params.get(ITEM_PARAM))
        : undefined,
  };
}

/** The query string that `findRegion` and `findSelection` read. */
export function selectionSearch(regionId: string, markerId?: string, spot?: IndoorSpot): string {
  const params = new URLSearchParams({ [REGION_PARAM]: regionId });
  if (markerId) params.set(MARKER_PARAM, markerId);
  if (spot) params.set(FLOOR_PARAM, spot.floorId);
  if (spot?.itemId) params.set(ITEM_PARAM, spot.itemId);
  return `?${params}`;
}
