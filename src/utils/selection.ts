import {
  FLOOR_PARAM,
  ITEM_PARAM,
  LAYOUT_PARAM,
  MARKER_PARAM,
  REGION_PARAM,
} from '../constants/url';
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
  /** The interior that is open, of a building with `layouts`. */
  layoutId?: string;
}

/** The region that the address names. Undefined when it names none, or one that does not exist. */
export function findRegion<R extends { id: string }>(
  search: string,
  regions: readonly R[],
): R | undefined {
  const linkedId = new URLSearchParams(search).get(REGION_PARAM);
  return regions.find(({ id }) => id === linkedId);
}

/**
 * The query string for a visit to a region's own page, `<region id>/`, which search engines list.
 * Undefined for any other page, and when the address already names a region.
 */
export function regionPageSearch(
  { pathname, search }: Pick<Location, 'pathname' | 'search'>,
  regions: readonly { id: string }[],
): string | undefined {
  if (new URLSearchParams(search).has(REGION_PARAM)) return undefined;
  const lastPart = pathname.split('/').findLast((part) => part !== '');
  const region = regions.find(({ id }) => id === lastPart);
  return region && selectionSearch(region.id);
}

/** Finds what the address points to in the region that `findRegion` gives. Unknown ids are ignored. */
export function findSelection(
  search: string,
  region: Region,
  interiors: ReadonlyMap<string, Interior>,
): Selection {
  const params = new URLSearchParams(search);
  const marker = region.markers.find(({ id }) => id === params.get(MARKER_PARAM));
  const layout = marker?.layouts?.find(({ interior: id }) => id === params.get(LAYOUT_PARAM));
  const interiorId = layout?.interior ?? marker?.interior;
  const interior = interiorId === undefined ? undefined : interiors.get(interiorId);
  const floorId = params.get(FLOOR_PARAM);

  return {
    marker,
    inside:
      marker && interior && floorId !== null
        ? openInside(marker, interior, floorId, params.get(ITEM_PARAM), layout)
        : undefined,
  };
}

/** The query string that `findRegion` and `findSelection` read. */
export function selectionSearch(regionId: string, markerId?: string, spot?: IndoorSpot): string {
  const params = new URLSearchParams({ [REGION_PARAM]: regionId });
  if (markerId) params.set(MARKER_PARAM, markerId);
  if (spot?.layoutId) params.set(LAYOUT_PARAM, spot.layoutId);
  if (spot) params.set(FLOOR_PARAM, spot.floorId);
  if (spot?.itemId) params.set(ITEM_PARAM, spot.itemId);
  return `?${params}`;
}
