import { FLOOR_PARAM, LAYOUT_PARAM, MARKER_PARAM, REGION_PARAM } from '../constants/url';
import { ON_MAP_PREFIX } from '../constants/workshop';
import type { ListedInside } from '../data/insideListSchema';
import type { Interior } from '../data/interiorSchema';
import type { Region } from '../data/schema';
import { InsideKind } from '../enums/InsideKind';
import type { MarkerType } from '../enums/MarkerType';
import { entranceFloor, markerCount } from './interiors';

/** Every inside of all regions, by name. An interior that no marker has is left out: it cannot be opened. */
export function insideList(
  regions: readonly Pick<Region, 'id' | 'name' | 'markers'>[],
  interiors: readonly Interior[],
): ListedInside[] {
  const found = new Map<string, Pick<ListedInside, 'name' | 'type' | 'places'>>();
  for (const { id: regionId, name: regionName, markers } of regions) {
    for (const { id: markerId, name, type, interior, layouts = [] } of markers) {
      const add = (id: string, layoutId?: string) => {
        const inside = found.get(id) ?? { name, type, places: [] };
        inside.places.push({ regionId, regionName, markerId, layoutId });
        found.set(id, inside);
      };
      if (interior !== undefined) add(interior);
      layouts.forEach((layout) => add(layout.interior, layout.interior));
    }
  }
  return interiors
    .flatMap((interior) => {
      const inside = found.get(interior.id);
      if (!inside) return [];
      return {
        ...inside,
        id: interior.id,
        isOnMap: interior.id.startsWith(ON_MAP_PREFIX),
        has3D: interior.rooms !== undefined,
        floors: interior.floors.length,
        markers: markerCount(interior),
        floorId: entranceFloor(interior).id,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
}

/** The inside that the address opens, and which of its places that is. Undefined when it opens none. */
export function openedInside(
  insides: readonly ListedInside[],
  search: string,
): { inside: ListedInside; place: number } | undefined {
  const params = new URLSearchParams(search);
  if (!params.has(FLOOR_PARAM)) return undefined;
  for (const inside of insides) {
    const place = inside.places.findIndex(
      ({ regionId, markerId, layoutId }) =>
        regionId === params.get(REGION_PARAM) &&
        markerId === params.get(MARKER_PARAM) &&
        (layoutId ?? null) === params.get(LAYOUT_PARAM),
    );
    if (place >= 0) return { inside, place };
  }
  return undefined;
}

export interface InsideFilter {
  /** Words that the name, the id or a region must have, in any order. */
  query: string;
  kind: InsideKind;
  /** Undefined: all. */
  type: MarkerType | undefined;
  regionId: string | undefined;
}

export function filteredInsides(
  insides: readonly ListedInside[],
  { query, kind, type, regionId }: InsideFilter,
): ListedInside[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return insides.filter((inside) => {
    const { id, name, places, isOnMap } = inside;
    const all = [id, name, ...places.map(({ regionName }) => regionName)].join(' ').toLowerCase();
    return (
      (kind === InsideKind.All || isOnMap === (kind === InsideKind.OnMap)) &&
      (type === undefined || inside.type === type) &&
      (regionId === undefined || places.some((place) => place.regionId === regionId)) &&
      words.every((word) => all.includes(word))
    );
  });
}
