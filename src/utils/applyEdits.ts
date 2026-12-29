import { CAVE_SCALE } from '../constants/terrain';
import type { Edit } from '../data/editsSchema';
import type { Floor, Interior } from '../data/interiorSchema';
import type { FloorIn3D, RoomsFile } from '../data/roomsSchema';
import type { Region } from '../data/schema';
import type { Terrain, TerrainModel } from '../data/terrainSchema';
import { EditLayer } from '../enums/EditLayer';
import { FloorShape } from '../enums/FloorShape';
import type { EditItem, ItemMakers } from '../types/editItem';
import type { Size } from '../types/geometry';
import type { Land } from '../types/space';
import {
  markerItem,
  nameItems,
  stairsItems,
  terrainItems,
  thingItems,
  wallItems,
  type MarkerSurroundings,
} from './editItems';
import { flatLand, onLand, readLand } from './land';
import { shapeMaker } from './shapeData';
import { partsOf, placedItems, staleEdits } from './placedItems';

export const surroundingsOnLand = (
  terrain: Pick<Terrain, 'metresPerPixel' | 'markerHeights' | 'loot' | 'ropes'>,
  land: Land,
): MarkerSurroundings => ({
  metresPerPixel: terrain.metresPerPixel,
  groundAt: (spot) => onLand(land, spot).y,
  heights: terrain.markerHeights ?? {},
  loot: terrain.loot ?? [],
  ropes: terrain.ropes ?? [],
});

/** The ground of a floor of a building or cave. */
export function groundOfFloor(
  floor: FloorIn3D | undefined,
  plan: Size,
  pixelsPerMetre: number,
): Land {
  if (floor?.shape === FloorShape.Cave) {
    return readLand({ ...floor, metresPerPixel: 1 / pixelsPerMetre }, plan, CAVE_SCALE);
  }
  return flatLand(
    plan,
    pixelsPerMetre,
    floor?.shape === FloorShape.Real ? floor.ground : undefined,
  );
}

export const surroundingsOnFloor = (
  floor: FloorIn3D | undefined,
  land: Land,
): MarkerSurroundings => ({
  metresPerPixel: land.metresPerPixel,
  groundAt: (spot) => onLand(land, spot).y,
  heights: (floor && 'markerHeights' in floor && floor.markerHeights) || {},
  loot: [],
  ropes: [],
});

/** `models` are those of the map: a new shape adds its own to them. */
export function itemMakers(
  around: MarkerSurroundings | undefined,
  models: TerrainModel[],
): ItemMakers {
  const shape = shapeMaker(models);
  return {
    marker: (marker) => markerItem(marker, around),
    shape: (key, data, name) => shape(key, data, name, around?.metresPerPixel ?? 1),
  };
}

export const regionItems = (
  { markers, places }: Pick<Region, 'markers' | 'places'>,
  around?: MarkerSurroundings,
): EditItem[] => [...markers.map((marker) => markerItem(marker, around)), ...nameItems(places)];

/** What can be edited on one floor. */
export const floorItems = (
  { markers, stairs }: Pick<Floor, 'markers' | 'stairs'>,
  around: MarkerSurroundings | undefined,
  floor: FloorIn3D | undefined,
  models: readonly TerrainModel[] = [],
): EditItem[] => [
  ...markers.map((marker) => markerItem(marker, around)),
  ...stairsItems(stairs),
  ...(around && floor && 'things' in floor
    ? thingItems(floor.things ?? [], models, around.metresPerPixel)
    : []),
  ...(around && floor && 'walls' in floor
    ? wallItems(floor.walls ?? [], models, around.metresPerPixel)
    : []),
];

const isOfLayers =
  (...layers: readonly EditLayer[]) =>
  ({ layer }: Edit) =>
    layers.includes(layer);

const isOnFloor =
  (floorId: string) =>
  ({ floor }: Edit) =>
    floor === floorId;

/** The same list with places of one shape written together. */
export function joined<T extends { places: number[] }>(
  parts: readonly T[],
  shapeOf: (part: T) => string,
): T[] {
  const shapes = new Map<string, T>();
  for (const part of parts) {
    const shape = shapeOf(part);
    const known = shapes.get(shape);
    if (known) for (const number of part.places) known.places.push(number);
    else shapes.set(shape, { ...part, places: [...part.places] });
  }
  return [...shapes.values()];
}

/** The region with its edits. A file without edits stays the same object, here and below. */
export function editedRegion(region: Region, edits: readonly Edit[]): Region {
  if (edits.length === 0) return region;
  const own = edits.filter(isOfLayers(EditLayer.Markers, EditLayer.Names));
  const { markers, names } = partsOf(
    placedItems(regionItems(region), own, itemMakers(undefined, [])),
  );
  return { ...region, markers, places: names };
}

/** The 3D map of a region with its edits. `region` is the exported one. */
export function editedTerrain(terrain: Terrain, region: Region, edits: readonly Edit[]): Terrain {
  if (edits.length === 0) return terrain;
  const land = readLand(terrain, region.image);
  const around = surroundingsOnLand(terrain, land);
  const models = [...(terrain.models ?? [])];
  const parts = partsOf(
    placedItems(
      [...regionItems(region, around), ...terrainItems(terrain, land)],
      edits,
      itemMakers(around, models),
    ),
  );
  return {
    ...terrain,
    houses: parts.houses,
    things: joined(parts.things, ({ of }) => String(of)),
    burnable: parts.burnable,
    caves: parts.caves.flatMap(({ x, y }) => [x, y]),
    ...(parts.mouths.length > 0 && { mouths: parts.mouths }),
    rails: parts.rails,
    vehicles: parts.vehicles,
    forest: joined(parts.trees, ({ near, far }) => `${near} ${far}`),
    loot: parts.loot,
    ropes: parts.ropes,
    markerHeights: Object.fromEntries(parts.markerHeights),
    models,
  };
}

export function editedInterior(interior: Interior, edits: readonly Edit[]): Interior {
  if (edits.length === 0) return interior;
  const own = edits.filter(isOfLayers(EditLayer.Markers, EditLayer.Stairs));
  return {
    ...interior,
    floors: interior.floors.map((floor) => {
      const items = floorItems(floor, undefined, undefined);
      const { markers, stairs } = partsOf(
        placedItems(items, own.filter(isOnFloor(floor.id)), itemMakers(undefined, [])),
      );
      return { ...floor, markers, stairs };
    }),
  };
}

/** The rooms of a building in 3D with their edits. `interior` is the exported one. */
export function editedRooms(
  rooms: RoomsFile,
  interior: Interior,
  edits: readonly Edit[],
): RoomsFile {
  if (edits.length === 0) return rooms;
  const models = [...(rooms.models ?? [])];
  const floors = rooms.floors.map((floor) => {
    const flat = interior.floors.find(({ id }) => id === floor.id);
    const own = edits.filter(isOnFloor(floor.id));
    const hasThings = floor.shape === FloorShape.Real || floor.shape === FloorShape.Cave;
    if (!flat || !hasThings || own.length === 0) return floor;
    const land = groundOfFloor(floor, flat.plan, interior.pixelsPerMetre);
    const around = surroundingsOnFloor(floor, land);
    const { things, walls, markerHeights } = partsOf(
      placedItems(floorItems(flat, around, floor, rooms.models), own, itemMakers(around, models)),
    );
    const written = {
      markerHeights: Object.fromEntries(markerHeights),
      ...(floor.walls && {
        walls: joined(walls, ({ of, turn, kind, hangs }) =>
          JSON.stringify([of, turn, kind, hangs]),
        ),
      }),
    };
    const joinedThings = joined(things, ({ of }) => String(of));
    if (floor.shape === FloorShape.Real) return { ...floor, ...written, things: joinedThings };
    // A cave without things gets rock along its rims.
    return { ...floor, ...written, ...(floor.things && { things: joinedThings }) };
  });
  return { ...rooms, floors, ...(models.length > 0 && { models }) };
}

/** Edits that nothing in the exported files fits any more. */
export function staleInRegion(
  region: Region,
  terrain: Terrain | undefined,
  edits: readonly Edit[],
) {
  const items = terrain ? terrainItems(terrain, readLand(terrain, region.image)) : [];
  return staleEdits([...regionItems(region), ...items], edits);
}

export function staleInInterior(
  interior: Interior,
  rooms: RoomsFile | undefined,
  edits: readonly Edit[],
) {
  const known = interior.floors.flatMap((flat) => {
    const floor = rooms?.floors.find(({ id }) => id === flat.id);
    const land = groundOfFloor(floor, flat.plan, interior.pixelsPerMetre);
    const items = floorItems(flat, surroundingsOnFloor(floor, land), floor, rooms?.models);
    return staleEdits(items, edits.filter(isOnFloor(flat.id)));
  });
  const floorIds = new Set(interior.floors.map(({ id }) => id));
  return [...known, ...edits.filter(({ floor }) => floor === undefined || !floorIds.has(floor))];
}
