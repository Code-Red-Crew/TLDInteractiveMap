import { ROOM_COLORS } from '../constants/rooms';
import { CAVE_SCALE } from '../constants/terrain';
import { AROUND_SQUARE, GROUND_SQUARE } from '../constants/wholeCave';
import type { Floor, Interior } from '../data/interiorSchema';
import type { Cave, FloorIn3D } from '../data/roomsSchema';
import type { TerrainModel } from '../data/terrainSchema';
import { FloorShape } from '../enums/FloorShape';
import type { Point, Size } from '../types/geometry';
import type { Land, OrbitView, SceneModel } from '../types/space';
import { emptyPicture } from './floorPicture';
import { groundAt, heightAt, readLand } from './land';
import { ShapeMesh } from './shapeMesh';
import { addThing } from './thingShapes';
import { wallCode } from './wallCode';

/** A level of a cave, with its place in the whole cave. */
type Level = Floor & Required<Pick<Floor, 'at'>>;

/** All levels of a cave, which lie over and beside each other as in the game. */
export interface WholeCave {
  levels: readonly Level[];
  /** Of all levels together, in pixels. */
  size: Size;
  pixelsPerMetre: number;
}

const isLevel = (floor: Floor): floor is Level => floor.at !== undefined;

/** The cave as one, when its levels say where they are. Undefined for buildings, and for caves on one level. */
export function wholeCave({ floors, pixelsPerMetre }: Interior): WholeCave | undefined {
  const levels = floors.filter(isLevel);
  if (levels.length < 2 || levels.length < floors.length) return undefined;
  const width = Math.max(...levels.map(({ at, plan }) => at[0] * pixelsPerMetre + plan.width));
  const height = Math.max(...levels.map(({ at, plan }) => at[2] * pixelsPerMetre + plan.height));
  return { levels, size: { width, height }, pixelsPerMetre };
}

/** Moves what is on the plan of a level to where it is in the whole cave. */
export function inWholeCave<T extends Point>(
  { levels, pixelsPerMetre }: WholeCave,
  levelId: string,
  spots: readonly T[],
): T[] {
  const [east, , south] = levels.find(({ id }) => id === levelId)?.at ?? [0, 0, 0];
  return spots.map((spot) => ({
    ...spot,
    x: spot.x + east * pixelsPerMetre,
    y: spot.y + south * pixelsPerMetre,
  }));
}

interface LevelIn3D {
  at: Level['at'];
  floor: Cave;
  level: Level;
  land: Land;
}

function levelsIn3D(
  { levels, pixelsPerMetre }: WholeCave,
  floors: readonly FloorIn3D[],
): LevelIn3D[] {
  return levels.map((level) => {
    const floor = floors.find(({ id }) => id === level.id);
    if (floor?.shape !== FloorShape.Cave) throw new Error(`"${level.id}" is no level of a cave`);
    const land = readLand({ ...floor, metresPerPixel: 1 / pixelsPerMetre }, level.plan, CAVE_SCALE);
    return { at: level.at, floor, level, land };
  });
}

/** The highest ground of all levels at each spot, a metre apart: what a look from above meets first. */
function highestLand({ size, pixelsPerMetre }: WholeCave, levels: readonly LevelIn3D[]): Land {
  const [width, depth] = [size.width / pixelsPerMetre, size.height / pixelsPerMetre];
  const [columns, rows] = [Math.ceil(width) + 1, Math.ceil(depth) + 1];
  const [stepX, stepZ] = [width / (columns - 1), depth / (rows - 1)];
  const heights = new Float32Array(columns * rows).fill(NaN);
  for (const { at, land } of levels) {
    const [firstColumn, lastColumn] = [at[0] / stepX, (at[0] + land.width) / stepX];
    const [firstRow, lastRow] = [at[2] / stepZ, (at[2] + land.depth) / stepZ];
    for (let row = Math.ceil(firstRow); row <= Math.min(lastRow, rows - 1); row++) {
      for (
        let column = Math.ceil(firstColumn);
        column <= Math.min(lastColumn, columns - 1);
        column++
      ) {
        const height = at[1] + heightAt(land, column * stepX - at[0], row * stepZ - at[2]);
        const before = heights[row * columns + column] ?? NaN;
        if (!(height <= before) && !Number.isNaN(height)) heights[row * columns + column] = height;
      }
    }
  }
  return {
    columns,
    rows,
    stepX,
    stepZ,
    width,
    depth,
    metresPerPixel: 1 / pixelsPerMetre,
    heights,
    lowest: Math.min(...levels.map(({ at, land }) => at[1] + land.lowest)),
    highest: Math.max(...levels.map(({ at, land }) => at[1] + land.highest)),
    scale: CAVE_SCALE,
  };
}

/** Which squares of a grid have their middle inside the lines around the ground, row by row. */
export function squaresInside(
  rims: Cave['rims'],
  columns: number,
  rows: number,
  /** Pixels of the plan. */
  side: number,
): Uint8Array {
  const inside = new Uint8Array(columns * rows);
  for (let row = 0; row < rows; row++) {
    const y = (row + 0.5) * side;
    const crossings = rims
      .flatMap((rim) =>
        rim.flatMap(([x, from], index) => {
          const [nextX, to] = rim[(index + 1) % rim.length] ?? [x, from];
          return from <= y === to <= y ? [] : [x + ((y - from) / (to - from)) * (nextX - x)];
        }),
      )
      .sort((a, b) => a - b);
    for (let i = 0; i + 1 < crossings.length; i += 2) {
      const first = Math.max(Math.ceil((crossings[i] ?? 0) / side - 0.5), 0);
      const last = Math.min(Math.floor((crossings[i + 1] ?? 0) / side - 0.5), columns - 1);
      if (last >= first) inside.fill(1, row * columns + first, row * columns + last + 1);
    }
  }
  return inside;
}

/** The ground of a level as shapes: only one land can be drawn as such, and levels lie over each other. */
function addGround(
  mesh: ShapeMesh,
  { at: [east, up, south], floor, land }: LevelIn3D,
  color: string = ROOM_COLORS.ground,
) {
  const [columns, rows] = [land.width, land.depth].map((size) => Math.floor(size / GROUND_SQUARE));
  if (!columns || !rows) return;
  const inside = squaresInside(floor.rims, columns, rows, GROUND_SQUARE / land.metresPerPixel);
  // A metre further, so that the ground ends under the rock.
  const isGround = (column: number, row: number) =>
    AROUND_SQUARE.some(([across, down]) => {
      const beside = column + across;
      return beside >= 0 && beside < columns && inside[(row + down) * columns + beside] === 1;
    });
  const corner = (column: number, row: number) => {
    const [x, z] = [column * GROUND_SQUARE, row * GROUND_SQUARE];
    return { x: east + x, y: up + heightAt(land, x, z), z: south + z };
  };
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      if (!isGround(column, row)) continue;
      const [a, b] = [corner(column, row), corner(column, row + 1)];
      const [c, d] = [corner(column + 1, row + 1), corner(column + 1, row)];
      const heights = [a.y, b.y, c.y, d.y];
      if (heights.some(Number.isNaN)) continue;
      // On a slope, the ground under the rock would hang down behind it in teeth.
      const isSteep = Math.max(...heights) - Math.min(...heights) > GROUND_SQUARE;
      if (isSteep && inside[row * columns + column] !== 1) continue;
      mesh.quad(a, b, c, d, color);
    }
  }
}

/** The land of the whole cave, for what looks at or stands on it. */
export const wholeCaveLand = (
  cave: WholeCave,
  floors: readonly FloorIn3D[],
  aloneId?: string,
): Land =>
  highestLand(
    cave,
    levelsIn3D(cave, floors).filter(({ level }) => aloneId === undefined || level.id === aloneId),
  );

/** Moves the view to the ground that is nearest, so that it turns around a spot of the level that is shown alone. */
export function overNearestGround(view: OrbitView, land: Land): OrbitView {
  const { columns, stepX, stepZ, heights } = land;
  const { target } = view;
  let nearest = Infinity;
  let ground = target;
  heights.forEach((y, index) => {
    if (Number.isNaN(y)) return;
    const [x, z] = [(index % columns) * stepX, Math.floor(index / columns) * stepZ];
    const away = Math.hypot(x - target.x, z - target.z);
    if (away < nearest) [nearest, ground] = [away, { x, y, z }];
  });
  return { ...view, target: ground };
}

/** All levels of a cave in one picture, or one of them alone, with the ground of those under it in a pale colour. */
export function wholeCaveModel(
  cave: WholeCave,
  floors: readonly FloorIn3D[],
  models: readonly TerrainModel[] = [],
  aloneId?: string,
): SceneModel {
  const all = levelsIn3D(cave, floors);
  const alone = all.find(({ level }) => level.id === aloneId);
  const levels = alone ? [alone] : all;
  const below = alone ? all.filter(({ at }) => at[1] < alone.at[1]) : [];
  return {
    land: highestLand(cave, levels),
    surface: emptyPicture(),
    shapes: () => {
      const mesh = new ShapeMesh();
      for (const level of below) addGround(mesh, level, ROOM_COLORS.groundBelow);
      for (const level of levels) {
        addGround(mesh, level);
        const { things = [], walls = [] } = level.floor;
        for (const thing of things) addThing(mesh, thing, models, 0, level.at);
        for (const wall of walls) addThing(mesh, wall, models, wallCode(wall), level.at);
      }
      return mesh.data();
    },
    states: [],
    trees: [],
    hasHaze: false,
  };
}

/** How high each marker is in the whole cave, by its id in the file: the land is only right for the highest level. */
export function wholeCaveHeights(
  cave: WholeCave,
  floors: readonly FloorIn3D[],
): Record<string, number> {
  return Object.fromEntries(
    levelsIn3D(cave, floors).flatMap(({ at, floor, level, land }) =>
      level.markers.map(({ id, x, y }) => {
        const height =
          floor.markerHeights?.[id] ??
          groundAt(land, x * land.metresPerPixel, y * land.metresPerPixel);
        return [id, at[1] + height];
      }),
    ),
  );
}
