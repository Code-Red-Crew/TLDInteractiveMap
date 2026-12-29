import { THING_NUMBERS, TREE_NUMBERS } from '../constants/terrainShapes';
import { GROUND_SLACK } from '../constants/workshop';
import type { Placement } from '../data/editsSchema';
import type { Floor } from '../data/interiorSchema';
import type { RoomWall } from '../data/roomsSchema';
import type { Marker, Place } from '../data/schema';
import type {
  Terrain,
  TerrainBurnable,
  TerrainHouse,
  TerrainLoot,
  TerrainModel,
  TerrainRail,
  TerrainRope,
  TerrainState,
  TerrainThing,
  TerrainTreeKind,
  TerrainVehicle,
} from '../data/terrainSchema';
import { EditLayer } from '../enums/EditLayer';
import type { EditItem, MapParts } from '../types/editItem';
import type { Point } from '../types/geometry';
import type { Land } from '../types/space';
import { onLand } from './land';
import { mouthOnLand, pairs } from './terrainShapes';
import {
  inGroups,
  movedHouse,
  movedRail,
  movedRope,
  movedSpot,
  movedState,
  movedThings,
  movedTree,
  movedVehicle,
  movedWallTurn,
  shiftBetween,
  type Shift,
} from './moveShapes';

/** What the 3D map says about the markers of a map or floor. */
export interface MarkerSurroundings {
  metresPerPixel: number;
  /** The height of the ground at a spot of the map. */
  groundAt: (spot: Point) => number;
  /** Of markers that are not on the ground. */
  heights: Readonly<Record<string, number>>;
  /** What lies where a marker is. */
  loot: readonly TerrainLoot[];
  ropes: readonly TerrainRope[];
}

const cleanTurn = (degrees: number) => ((degrees % 360) + 360) % 360;

/** Every item with a key of its own: the second with the same one gets a number. */
function withOwnKeys(items: readonly EditItem[]): EditItem[] {
  const counts = new Map<string, number>();
  return items.map((item) => {
    const count = (counts.get(item.key) ?? 0) + 1;
    counts.set(item.key, count);
    return count === 1 ? item : { ...item, key: `${item.key}#${count}` };
  });
}

const movedPoint = (shift: Shift, { x, y }: Point): Point => {
  const { metresPerPixel } = shift;
  const spot = movedSpot(shift, { x: x * metresPerPixel, y: 0, z: y * metresPerPixel });
  return {
    x: Math.max(0, Math.round(spot.x / metresPerPixel)),
    y: Math.max(0, Math.round(spot.z / metresPerPixel)),
  };
};

/** A marker with all that goes where it goes: its height, the things that it stands for and its rope. */
export function markerItem(marker: Marker, around?: MarkerSurroundings): EditItem {
  const { id, x, y } = marker;
  const known = around?.heights[id];
  const height = known ?? around?.groundAt({ x, y });
  const placement: Placement = { x, y, ...(height !== undefined && { height }) };
  const loot = around?.loot.filter((one) => one.marker === id) ?? [];
  const ropes = around?.ropes.filter((one) => one.marker === id) ?? [];

  const heightAt = (to: Placement): MapParts['markerHeights'] => {
    if (to === placement || to.height === undefined) {
      return known === undefined ? [] : [[id, known]];
    }
    const isOnGround = Math.abs(to.height - (around?.groundAt(to) ?? 0)) < GROUND_SLACK;
    return isOnGround ? [] : [[id, to.height]];
  };

  return {
    layer: EditLayer.Markers,
    key: id,
    placement,
    name: marker.name,
    marker,
    look: id,
    at: (wanted, key) => {
      // Without a height it stands on the ground.
      const to =
        wanted.height === undefined && around
          ? { ...wanted, height: around.groundAt(wanted) }
          : wanted;
      const shift = shiftBetween(placement, to, around?.metresPerPixel ?? 1);
      const isThere = to === placement;
      const { climb } = marker;
      return {
        markers: [
          {
            ...marker,
            id: key,
            x: to.x,
            y: to.y,
            ...(climb &&
              !isThere && { climb: { ...climb, bottom: movedPoint(shift, climb.bottom) } }),
          },
        ],
        markerHeights: heightAt(to).map(([, metres]) => [key, metres]),
        loot: loot.map(({ things }) => ({
          marker: key,
          things: isThere
            ? things
            : things.map(({ of, places }) => ({ of, places: movedThings(shift, places) })),
        })),
        ropes: ropes.map((rope) => ({
          ...rope,
          marker: key,
          points: isThere ? rope.points : movedRope(shift, rope.points),
        })),
      };
    },
  };
}

export const nameItems = (places: readonly Place[]): EditItem[] =>
  withOwnKeys(
    places.map((place) => ({
      layer: EditLayer.Names,
      key: place.name,
      placement: { x: place.x, y: place.y },
      name: place.name,
      look: place.name,
      at: ({ x, y }) => ({ names: [{ ...place, x, y }] }),
    })),
  );

export const stairsItems = (stairs: Floor['stairs']): EditItem[] =>
  withOwnKeys(
    stairs.map((one) => ({
      layer: EditLayer.Stairs,
      key: `${one.to}@${one.x},${one.y}`,
      placement: { x: one.x, y: one.y },
      name: one.to,
      look: one.to,
      at: ({ x, y }) => ({ stairs: [{ ...one, x, y }] }),
    })),
  );

/** One height for a building that has many: only the difference to another one counts. */
const heightOf = ({ model, blocks, pieces, wheels }: TerrainHouse): number =>
  model ? model.at[1] / 100 : (blocks?.[0]?.eaves ?? (pieces?.[1] ?? wheels?.[1] ?? 0) / 100);

const housePlacement = (house: TerrainHouse): Placement => ({
  x: house.box[0],
  y: house.box[1],
  height: heightOf(house),
  turn: cleanTurn(house.box[4]),
});

export const buildingItems = (
  houses: readonly TerrainHouse[],
  metresPerPixel: number,
): EditItem[] =>
  withOwnKeys(
    houses.map((house, index) => {
      const placement = housePlacement(house);
      return {
        layer: EditLayer.Buildings,
        key: house.box.join(','),
        placement,
        look: String(house.model?.of ?? `own-${index}`),
        at: (to) => ({
          houses: [
            to === placement
              ? house
              : movedHouse(shiftBetween(placement, to, metresPerPixel), house),
          ],
        }),
      };
    }),
  );

function statePlacement({ houses, things }: TerrainState, metresPerPixel: number): Placement {
  const [house] = houses;
  if (house) return housePlacement(house);
  const [x = 0, height = 0, z = 0] = things[0]?.places ?? [];
  const pixel = 100 * metresPerPixel;
  return { x: x / pixel, y: z / pixel, height: height / 100, turn: 0 };
}

export const burnableItems = (
  burnable: readonly TerrainBurnable[],
  metresPerPixel: number,
): EditItem[] =>
  burnable.map((one) => {
    const placement = statePlacement(one.standing, metresPerPixel);
    return {
      layer: EditLayer.Burnable,
      key: one.marker,
      placement,
      name: one.marker,
      look: one.marker,
      at: (to) => {
        if (to === placement) return { burnable: [one] };
        const shift = shiftBetween(placement, to, metresPerPixel);
        return {
          burnable: [
            {
              ...one,
              standing: movedState(shift, one.standing),
              burnt: movedState(shift, one.burnt),
            },
          ],
        };
      },
    };
  });

/** Names a shape by its corners, so it has the same name after another export. */
function modelName({ spots }: TerrainModel): string {
  let hash = 7;
  for (const number of spots) hash = (Math.imul(hash, 31) + number) | 0;
  return `shape-${(hash >>> 0).toString(36)}`;
}

/** The middle of a shape on the map, at its foot. In centimetres. */
function footOf({ spots }: TerrainModel): readonly number[] {
  const low = [Infinity, Infinity, Infinity];
  const high = [-Infinity, -Infinity, -Infinity];
  spots.forEach((number, index) => {
    const axis = index % 3;
    low[axis] = Math.min(low[axis] ?? number, number);
    high[axis] = Math.max(high[axis] ?? number, number);
  });
  const [x = 0, y = 0, z = 0] = low;
  return [(x + (high[0] ?? x)) / 2, y, (z + (high[2] ?? z)) / 2];
}

interface ThingPart<T> {
  thing: T;
  place: readonly number[];
}

/**
 * Things that stand in many places, each place as one item. Shapes at the same spot with the same turn are the parts of
 * one object, such as a sign and its post, and stay together. A shape at 0, 0 that is not turned was exported where it
 * stands, as most walls are: each of those is an item of its own.
 */
function thingItemsOf<T extends TerrainThing>(
  things: readonly T[],
  models: readonly TerrainModel[],
  metresPerPixel: number,
  layer: EditLayer,
  write: (parts: readonly ThingPart<T>[], shift: Shift | undefined) => Partial<MapParts>,
): EditItem[] {
  const pixel = 100 * metresPerPixel;
  const objects = new Map<string, ThingPart<T>[]>();
  const items: EditItem[] = [];

  const add = (
    key: string,
    parts: readonly ThingPart<T>[],
    [x = 0, y = 0, z = 0]: readonly number[],
    yaw: number,
  ) => {
    const placement: Placement = {
      x: x / pixel,
      y: z / pixel,
      height: y / 100,
      turn: cleanTurn(-yaw / 10),
      scale: 1,
    };
    items.push({
      layer,
      key,
      placement,
      look: [...new Set(parts.map(({ thing }) => thing.of))].join('+'),
      at: (to) =>
        write(parts, to === placement ? undefined : shiftBetween(placement, to, metresPerPixel)),
    });
  };

  for (const thing of things) {
    const model = models[thing.of];
    for (const place of inGroups(thing.places, THING_NUMBERS)) {
      const spot = place.slice(0, 6);
      if (model && spot.every((number) => number === 0)) {
        add(modelName(model), [{ thing, place }], footOf(model), 0);
        continue;
      }
      const key = spot.join(',');
      const object = objects.get(key);
      if (object) object.push({ thing, place });
      else objects.set(key, [{ thing, place }]);
    }
  }
  for (const [key, parts] of objects) {
    const place = parts[0]?.place ?? [];
    add(key, parts, place, place[3] ?? 0);
  }
  return withOwnKeys(items);
}

export const thingItems = (
  things: readonly TerrainThing[],
  models: readonly TerrainModel[],
  metresPerPixel: number,
): EditItem[] =>
  thingItemsOf(things, models, metresPerPixel, EditLayer.Things, (parts, shift) => ({
    things: parts.map(({ thing: { of }, place }) => ({
      of,
      places: shift ? movedThings(shift, place) : [...place],
    })),
  }));

export const wallItems = (
  walls: readonly RoomWall[],
  models: readonly TerrainModel[],
  metresPerPixel: number,
): EditItem[] =>
  thingItemsOf(walls, models, metresPerPixel, EditLayer.Walls, (parts, shift) => ({
    walls: parts.map(({ thing, place }) => ({
      ...thing,
      places: shift ? movedThings(shift, place) : [...place],
      turn: shift ? movedWallTurn(shift, thing.turn) : thing.turn,
    })),
  }));

export const treeItems = (
  forest: readonly TerrainTreeKind[],
  metresPerPixel: number,
): EditItem[] => {
  const pixel = 10 * metresPerPixel;
  return withOwnKeys(
    forest.flatMap((kind) =>
      inGroups(kind.places, TREE_NUMBERS).map((tree): EditItem => {
        const [x = 0, y = 0, z = 0, , , turn = 0] = tree;
        const placement: Placement = {
          x: x / pixel,
          y: z / pixel,
          height: y / 10,
          turn: cleanTurn(turn / 10),
          scale: 1,
        };
        return {
          layer: EditLayer.Trees,
          key: `${x},${y},${z}`,
          placement,
          look: String(kind.near),
          at: (to) => ({
            trees: [
              {
                ...kind,
                places:
                  to === placement
                    ? tree
                    : movedTree(shiftBetween(placement, to, metresPerPixel), tree),
              },
            ],
          }),
        };
      }),
    ),
  );
};

export const caveMouthItems = (caves: Terrain['caves'], land: Land): EditItem[] =>
  withOwnKeys(
    pairs(caves).map((cave, index) => {
      const { turn, ...spot } = mouthOnLand(land, cave);
      const placement: Placement = { ...spot, turn: cleanTurn(turn) };
      return {
        layer: EditLayer.CaveMouths,
        key: `${cave.x},${cave.y}`,
        placement,
        name: String(index + 1),
        look: 'mouth',
        at: (to) => {
          if (to === placement) return { caves: [cave] };
          const { x, y, height = mouthOnLand(land, to).height, turn: turned = 0 } = to;
          return { mouths: [{ x, y, height, turn: turned }] };
        },
      };
    }),
  );

/** A track is moved as a whole, by the point in its middle. */
export const railItems = (rails: readonly TerrainRail[], metresPerPixel: number): EditItem[] =>
  withOwnKeys(
    rails.map((rail, index) => {
      const points = inGroups(rail, 3);
      const [x = 0, y = 0, height = 0] = points[Math.floor(points.length / 2)] ?? [];
      const placement: Placement = { x: Math.max(x, 0), y: Math.max(y, 0), height, turn: 0 };
      return {
        layer: EditLayer.Rails,
        key: [...rail.slice(0, 3), ...rail.slice(-3)].join(','),
        placement,
        name: String(index + 1),
        look: `rail-${index + 1}`,
        at: (to) => ({
          rails: [
            to === placement ? rail : movedRail(shiftBetween(placement, to, metresPerPixel), rail),
          ],
        }),
      };
    }),
  );

/** Those without a shape of the game. Most vehicles are buildings. */
export const vehicleItems = (vehicles: readonly TerrainVehicle[], land: Land): EditItem[] =>
  withOwnKeys(
    vehicles.map((vehicle) => {
      const [x, y, , , turn] = vehicle.box;
      const groundUnder = (spot: Point) => onLand(land, spot).y;
      const placement: Placement = {
        x,
        y,
        height: vehicle.height ?? groundUnder({ x, y }),
        turn: cleanTurn(turn),
      };
      return {
        layer: EditLayer.Buildings,
        key: vehicle.box.join(','),
        placement,
        name: vehicle.kind,
        look: vehicle.kind ?? 'vehicle',
        at: (to) => {
          if (to === placement) return { vehicles: [vehicle] };
          const { height } = to;
          const isOnLand =
            height === undefined || Math.abs(height - groundUnder(to)) < GROUND_SLACK;
          const shift = shiftBetween(placement, to, land.metresPerPixel);
          return { vehicles: [movedVehicle(shift, vehicle, isOnLand ? undefined : height)] };
        },
      };
    }),
  );

/** Everything of a 3D map that can be edited, apart from its markers. */
export const terrainItems = (
  {
    metresPerPixel,
    houses,
    burnable = [],
    things = [],
    forest = [],
    models = [],
    caves,
    rails,
    vehicles,
  }: Pick<
    Terrain,
    | 'metresPerPixel'
    | 'houses'
    | 'burnable'
    | 'things'
    | 'forest'
    | 'models'
    | 'caves'
    | 'rails'
    | 'vehicles'
  >,
  land: Land,
): EditItem[] => [
  ...buildingItems(houses, metresPerPixel),
  ...vehicleItems(vehicles, land),
  ...burnableItems(burnable, metresPerPixel),
  ...caveMouthItems(caves, land),
  ...railItems(rails, metresPerPixel),
  ...thingItems(things, models, metresPerPixel),
  ...treeItems(forest, metresPerPixel),
];
