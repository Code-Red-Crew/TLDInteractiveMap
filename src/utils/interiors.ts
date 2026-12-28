import type { Floor, Interior } from '../data/interiorSchema';
import type { Marker, MarkerLayout } from '../data/schema';
import { FloorKind } from '../enums/FloorKind';

/** An open building: what the player sees of it, and where they are in it. */
export interface Inside {
  building: Marker;
  interior: Interior;
  /** Set when this is only one of the insides that the building can have. */
  layout?: MarkerLayout;
  /** The building's own floors; see `indoorFloors`. */
  floors: readonly Floor[];
  floor: Floor;
  /** The open marker on that floor. */
  item?: Marker;
}

/** The part of a link that opens this inside of the building again. */
export const layoutSpot = ({ layout }: Pick<Inside, 'layout'>) => ({ layoutId: layout?.interior });

/** Id of a marker inside a building, among the ids of its region: buildings can share one interior. */
export function indoorId(buildingId: string, markerId: string): string {
  return `${buildingId}/${markerId}`;
}

/** The marker's id in the interior's own file. */
export function idInInterior(id: string): string {
  return id.slice(id.indexOf('/') + 1);
}

/** Id of the building that an indoor marker is in. */
export function buildingIdOf(id: string): string {
  return id.slice(0, id.indexOf('/'));
}

/** Id of an interior that is made for one building, because its things differ from those of others with the same plan. */
export function interiorOfBuilding(interiorId: string, buildingId: string): string {
  return `${interiorId}/${buildingId}`;
}

/** Whether two buildings have the same plan. */
export function havePlanInCommon(
  a: Pick<Marker, 'interior'>,
  b: Pick<Marker, 'interior'>,
): boolean {
  return a.interior?.split('/')[0] === b.interior?.split('/')[0];
}

/** The interior's floors with the ids that its markers have in this building. */
export function indoorFloors(interior: Interior, buildingId: string): Floor[] {
  return interior.floors.map((floor) => ({
    ...floor,
    markers: floor.markers.map((marker) => ({ ...marker, id: indoorId(buildingId, marker.id) })),
  }));
}

/** Heights of markers from the file of the rooms, by the ids that the markers have in this building. */
export function indoorHeights(
  heights: Readonly<Record<string, number>>,
  buildingId: string,
): ReadonlyMap<string, number> {
  return new Map(Object.entries(heights).map(([id, height]) => [indoorId(buildingId, id), height]));
}

/** The floor that a player comes in on. */
export function entranceFloor({ floors }: Interior): Floor {
  const floor = floors.find(({ kind }) => kind === FloorKind.Ground) ?? floors[0];
  if (!floor) throw new Error('An interior has no floors');
  return floor;
}

export function markerCount({ floors }: Interior): number {
  return floors.reduce((count, { markers }) => count + markers.length, 0);
}

/**
 * Opens a building on a floor. An open marker decides the floor, and an unknown floor becomes the entrance: a
 * link can be older than the building's present plan.
 */
export function openInside(
  building: Marker,
  interior: Interior,
  floorId: string,
  itemId: string | null,
  layout?: MarkerLayout,
): Inside {
  const floors = indoorFloors(interior, building.id);
  const isItem = ({ id }: Marker) => itemId !== null && id === indoorId(building.id, itemId);
  const floor =
    floors.find(({ markers }) => markers.some(isItem)) ??
    floors.find(({ id }) => id === floorId) ??
    entranceFloor({ ...interior, floors });
  return { building, interior, layout, floors, floor, item: floor.markers.find(isItem) };
}
