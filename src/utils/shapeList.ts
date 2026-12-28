import { CORNER_NUMBERS } from '../constants/terrainShapes';
import { LOW_WALL, WALL_FACTOR, WALL_KINDS, WALL_TURNS } from '../constants/walls';
import { WallKind } from '../enums/WallKind';
import type { Box3, Position3 } from '../types/space';
import { cross, dot } from './matrix';
import { ShapeMesh } from './shapeMesh';

/** Which part of a list for the graphics card is of one thing, and the room that it takes. */
export interface ShapeRange {
  id: string;
  /** Of its numbers in the list. */
  start: number;
  end: number;
  box: Box3;
}

/** Shapes of many things in one list. */
export interface ShapeList {
  numbers: Float32Array;
  ranges: ReadonlyMap<string, ShapeRange>;
}

export interface Ray {
  from: Position3;
  /** One metre long. */
  direction: Position3;
}

const minus = (a: Position3, b: Position3): Position3 => ({
  x: a.x - b.x,
  y: a.y - b.y,
  z: a.z - b.z,
});

const cornerAt = (numbers: Float32Array, at: number): Position3 => ({
  x: numbers[at] ?? 0,
  y: numbers[at + 1] ?? 0,
  z: numbers[at + 2] ?? 0,
});

export function boxOf(numbers: Float32Array, start = 0, end = numbers.length): Box3 {
  const low = { x: Infinity, y: Infinity, z: Infinity };
  const high = { x: -Infinity, y: -Infinity, z: -Infinity };
  for (let at = start; at < end; at += CORNER_NUMBERS) {
    const { x, y, z } = cornerAt(numbers, at);
    low.x = Math.min(low.x, x);
    low.y = Math.min(low.y, y);
    low.z = Math.min(low.z, z);
    high.x = Math.max(high.x, x);
    high.y = Math.max(high.y, y);
    high.z = Math.max(high.z, z);
  }
  return { low, high };
}

/** `draw` adds the shape of one thing. Things without a shape are not in the ranges. */
export function shapeList<T extends { id: string }>(
  things: readonly T[],
  draw: (mesh: ShapeMesh, thing: T) => void,
): ShapeList {
  const mesh = new ShapeMesh();
  const parts = things.map((thing) => {
    const start = mesh.data().length;
    draw(mesh, thing);
    return { id: thing.id, start, end: mesh.data().length };
  });
  const numbers = mesh.data();
  return {
    numbers,
    ranges: new Map(
      parts
        .filter(({ start, end }) => end > start)
        .map((part) => [part.id, { ...part, box: boxOf(numbers, part.start, part.end) }]),
    ),
  };
}

/** How far away a ray meets a box. Undefined when it goes past it. */
export function distanceToBox({ from, direction }: Ray, { low, high }: Box3): number | undefined {
  let [near, far] = [0, Infinity];
  for (const axis of ['x', 'y', 'z'] as const) {
    const [a, b] = [
      (low[axis] - from[axis]) / direction[axis],
      (high[axis] - from[axis]) / direction[axis],
    ];
    // Not a number: it goes along a side, exactly on it.
    if (Number.isNaN(a) || Number.isNaN(b)) continue;
    near = Math.max(near, Math.min(a, b));
    far = Math.min(far, Math.max(a, b));
  }
  return near <= far ? near : undefined;
}

/** How far away a ray meets a triangle, from either side. */
function distanceToTriangle({ from, direction }: Ray, a: Position3, b: Position3, c: Position3) {
  const [along, across] = [minus(b, a), minus(c, a)];
  const side = cross(direction, across);
  const slant = dot(along, side);
  if (Math.abs(slant) < 1e-9) return undefined;
  const away = minus(from, a);
  const u = dot(away, side) / slant;
  if (u < 0 || u > 1) return undefined;
  const other = cross(away, along);
  const v = dot(direction, other) / slant;
  if (v < 0 || u + v > 1) return undefined;
  const distance = dot(across, other) / slant;
  return distance > 0 ? distance : undefined;
}

/** What is shown of a wall while all walls are low, as the program of the shapes decides it. */
function topOfLowWall(pattern: number): number {
  const wall = Math.floor(pattern / WALL_FACTOR);
  if (wall === 0) return Infinity;
  const about = Math.floor((wall - 1) / WALL_TURNS);
  const goesAway = about >= WALL_KINDS || about % WALL_KINDS === WallKind.Roof;
  return goesAway ? -Infinity : LOW_WALL;
}

/** The first thing of a list that a ray meets. */
export function firstHit(
  { numbers, ranges }: ShapeList,
  ray: Ray,
  { isLeftOut, areWallsLow }: { isLeftOut: (id: string) => boolean; areWallsLow: boolean },
): { id: string; distance: number } | undefined {
  let nearest: { id: string; distance: number } | undefined;
  for (const { id, start, end, box } of ranges.values()) {
    const toBox = distanceToBox(ray, box);
    if (toBox === undefined || toBox >= (nearest?.distance ?? Infinity) || isLeftOut(id)) continue;
    for (let at = start; at < end; at += 3 * CORNER_NUMBERS) {
      const distance = distanceToTriangle(
        ray,
        cornerAt(numbers, at),
        cornerAt(numbers, at + CORNER_NUMBERS),
        cornerAt(numbers, at + 2 * CORNER_NUMBERS),
      );
      if (distance === undefined || distance >= (nearest?.distance ?? Infinity)) continue;
      const height = ray.from.y + ray.direction.y * distance;
      if (areWallsLow && height > topOfLowWall(numbers[at + CORNER_NUMBERS - 1] ?? 0)) continue;
      nearest = { id, distance };
    }
  }
  return nearest;
}
