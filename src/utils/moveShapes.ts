import {
  PIECE_NUMBERS,
  THING_NUMBERS,
  TREE_NUMBERS,
  WHEEL_NUMBERS,
} from '../constants/terrainShapes';
import { WALL_TURNS } from '../constants/walls';
import type { Placement } from '../data/editsSchema';
import type {
  TerrainBands,
  TerrainBlock,
  TerrainBox,
  TerrainHouse,
  TerrainHull,
  TerrainRail,
  TerrainRope,
  TerrainState,
  TerrainVehicle,
} from '../data/terrainSchema';
import type { Position3 } from '../types/space';

/** How something moves: to another spot, turned around it and made larger from it. Metres and degrees, clockwise. */
export interface Shift {
  from: Position3;
  to: Position3;
  turn: number;
  scale: number;
  metresPerPixel: number;
}

export function shiftBetween(from: Placement, to: Placement, metresPerPixel: number): Shift {
  const spot = ({ x, y, height = 0 }: Placement): Position3 => ({
    x: x * metresPerPixel,
    y: height,
    z: y * metresPerPixel,
  });
  return {
    from: spot(from),
    to: spot(to),
    turn: (to.turn ?? 0) - (from.turn ?? 0),
    scale: (to.scale ?? 1) / (from.scale ?? 1),
    metresPerPixel,
  };
}

/** Keeps a list of numbers that belong together in groups of `size`. */
export const inGroups = (list: readonly number[], size: number): number[][] =>
  Array.from({ length: list.length / size }, (_, i) => list.slice(i * size, (i + 1) * size));

/** Turned around the origin, clockwise on the map. */
export function turned(x: number, z: number, degrees: number): readonly [number, number] {
  const angle = (degrees * Math.PI) / 180;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  return [x * cos - z * sin, x * sin + z * cos];
}

export function movedSpot({ from, to, turn, scale }: Shift, spot: Position3): Position3 {
  const [x, z] = turned(spot.x - from.x, spot.z - from.z, turn);
  return { x: to.x + x * scale, y: to.y + (spot.y - from.y) * scale, z: to.z + z * scale };
}

/** For positions that are whole numbers, `unit` of them to a metre. */
function movedNumbers(
  shift: Shift,
  [x = 0, y = 0, z = 0]: readonly number[],
  unit: number,
): [number, number, number] {
  const spot = movedSpot(shift, { x: x / unit, y: y / unit, z: z / unit });
  return [Math.round(spot.x * unit), Math.round(spot.y * unit), Math.round(spot.z * unit)];
}

/** One place of a thing, see `thingSchema`. Its turn is the one that goes counterclockwise. */
export function movedThing(shift: Shift, place: readonly number[]): number[] {
  const [yaw = 0, pitch = 0, roll = 0, ...sizes] = place.slice(3, THING_NUMBERS);
  return [
    ...movedNumbers(shift, place, 100),
    Math.round(yaw - shift.turn * 10),
    pitch,
    roll,
    ...sizes.map((size) => Math.round(size * shift.scale)),
  ];
}

export const movedThings = (shift: Shift, places: readonly number[]): number[] =>
  inGroups(places, THING_NUMBERS).flatMap((place) => movedThing(shift, place));

/** The side that a wall looks to, in steps of `WALL_TURNS`. */
export function movedWallTurn({ turn }: Shift, side: number): number {
  const steps = Math.round(side + (turn / 360) * WALL_TURNS);
  return ((steps % WALL_TURNS) + WALL_TURNS) % WALL_TURNS;
}

/** One tree, see `treeKindSchema`. */
export function movedTree(shift: Shift, tree: readonly number[]): number[] {
  const [size = 0, wide = 0, turn = 0] = tree.slice(3, TREE_NUMBERS);
  return [
    ...movedNumbers(shift, tree, 10),
    Math.max(1, Math.round(size * shift.scale)),
    wide,
    Math.round(turn + shift.turn * 10),
  ];
}

export const movedRope = (shift: Shift, points: TerrainRope['points']): number[] =>
  inGroups(points, 3).flatMap((point) => movedNumbers(shift, point, 100));

const rounded = (value: number) => Math.round(value * 1000) / 1000;

function movedBox(shift: Shift, [x, y, length, width, angle]: TerrainBox): TerrainBox {
  const { metresPerPixel } = shift;
  const spot = movedSpot(shift, { x: x * metresPerPixel, y: 0, z: y * metresPerPixel });
  return [
    rounded(spot.x / metresPerPixel),
    rounded(spot.z / metresPerPixel),
    length,
    width,
    rounded(angle + shift.turn),
  ];
}

/** Each point is x and y in pixels with a height in metres. */
export const movedRail = (shift: Shift, rail: TerrainRail): TerrainRail => {
  const { metresPerPixel } = shift;
  return inGroups(rail, 3).flatMap(([x = 0, y = 0, height = 0]) => {
    const spot = movedSpot(shift, { x: x * metresPerPixel, y: height, z: y * metresPerPixel });
    return [rounded(spot.x / metresPerPixel), rounded(spot.z / metresPerPixel), rounded(spot.y)];
  });
};

/** Without a height it stands on the land, and leans as that does. */
export const movedVehicle = (
  shift: Shift,
  { box, kind }: TerrainVehicle,
  height: number | undefined,
): TerrainVehicle => ({
  box: movedBox(shift, box),
  ...(kind && { kind }),
  ...(height !== undefined && { height }),
});

const liftOf = ({ from, to }: Shift) => to.y - from.y;

const movedBands = (shift: Shift, bands: TerrainBands): TerrainBands =>
  bands.map(([upper, ...paint]) => [
    upper === null ? null : rounded(upper + liftOf(shift)),
    ...paint,
  ]);

function movedBlock(shift: Shift, block: TerrainBlock): TerrainBlock {
  const lift = liftOf(shift);
  const { eaves, ridge, base } = block;
  return {
    ...block,
    box: movedBox(shift, block.box),
    eaves: rounded(eaves + lift),
    ...(ridge !== undefined && { ridge: rounded(ridge + lift) }),
    ...(base !== undefined && { base: rounded(base + lift) }),
    walls: block.walls.map((wall) => wall && { ...wall, bands: movedBands(shift, wall.bands) }),
  };
}

/** Building parts are measured from the middle of the building: they only turn with it, and go up. */
function movedPart(
  shift: Shift,
  [x = 0, y = 0, z = 0]: readonly number[],
): [number, number, number] {
  const [across, down] = turned(x, z, shift.turn);
  return [Math.round(across), Math.round(y + liftOf(shift) * 100), Math.round(down)];
}

const movedHull = (shift: Shift, hull: TerrainHull): TerrainHull => ({
  ...hull,
  spots: inGroups(hull.spots, 3).flatMap((spot) =>
    // Three times -1 is where it is open.
    spot.every((number) => number === -1) ? spot : movedPart(shift, spot),
  ),
});

/** A building or vehicle. It keeps its size: `scale` must be 1. */
export function movedHouse(shift: Shift, house: TerrainHouse): TerrainHouse {
  const { blocks, pieces, rounds, hulls, wheels, model } = house;
  const tenths = Math.round(shift.turn * 10);
  return {
    ...house,
    box: movedBox(shift, house.box),
    ...(blocks && { blocks: blocks.map((block) => movedBlock(shift, block)) }),
    ...(pieces && {
      pieces: inGroups(pieces, PIECE_NUMBERS).flatMap((piece) => [
        ...movedPart(shift, piece),
        ...piece.slice(3, 6),
        (piece[6] ?? 0) + tenths,
        ...piece.slice(7),
      ]),
    }),
    ...(rounds && {
      rounds: rounds.map((round) => {
        const [x, z] = turned(...round.at, shift.turn);
        return {
          ...round,
          at: [Math.round(x), Math.round(z)] satisfies [number, number],
          levels: round.levels.map(([height, radius]): [number, number] => [
            Math.round(height + liftOf(shift) * 100),
            radius,
          ]),
          bands: movedBands(shift, round.bands),
        };
      }),
    }),
    ...(hulls && { hulls: hulls.map((hull) => movedHull(shift, hull)) }),
    ...(wheels && {
      wheels: inGroups(wheels, WHEEL_NUMBERS).flatMap((wheel) => [
        ...movedPart(shift, wheel),
        ...wheel.slice(3, 5),
        (wheel[5] ?? 0) + tenths,
        ...wheel.slice(6),
      ]),
    }),
    ...(model && {
      model: {
        ...model,
        at: movedPart(shift, model.at),
        turn: model.turn + tenths,
      },
    }),
  };
}

export const movedState = (shift: Shift, { houses, things }: TerrainState): TerrainState => ({
  houses: houses.map((house) => movedHouse(shift, house)),
  things: things.map(({ of, places }) => ({ of, places: movedThings(shift, places) })),
});
