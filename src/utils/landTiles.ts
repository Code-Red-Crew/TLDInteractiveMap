import { LAND_POINT_NUMBERS } from '../constants/terrainShapes';
import { TILE_CELLS, TILE_STEPS } from '../constants/terrain';
import type { Box3, Land } from '../types/space';
import { GrowingList } from './growingList';

/** One way to draw a tile: a part of the list of triangles. */
export interface TileLevel {
  /** The first of its corners in the list, and how many it has. */
  start: number;
  count: number;
  /** Metres along the longer side of its squares. */
  square: number;
  /** Metres that the land is over or under it at most. */
  error: number;
}

export interface LandTile {
  box: Box3;
  /** From the finest to the coarsest. */
  levels: readonly TileLevel[];
}

/** The points of the land, row by row, with the direction of the land there. */
function landPoints({ columns, rows, stepX, stepZ, heights }: Land): Float32Array {
  const at = (column: number, row: number, instead: number) => {
    const isOnGrid = column >= 0 && row >= 0 && column < columns && row < rows;
    const height = isOnGrid ? (heights[row * columns + column] ?? NaN) : NaN;
    return Number.isNaN(height) ? instead : height;
  };
  const points = new Float32Array(columns * rows * LAND_POINT_NUMBERS);
  let next = 0;
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const height = at(column, row, 0);
      const slopeX = (at(column - 1, row, height) - at(column + 1, row, height)) / (2 * stepX);
      const slopeZ = (at(column, row - 1, height) - at(column, row + 1, height)) / (2 * stepZ);
      const length = Math.hypot(slopeX, 1, slopeZ);
      // One by one: a list for each of a million points takes a while.
      points[next++] = column * stepX;
      points[next++] = height;
      points[next++] = row * stepZ;
      points[next++] = slopeX / length;
      points[next++] = 1 / length;
      points[next++] = slopeZ / length;
    }
  }
  return points;
}

/** Every `step`-th number from one to another, and always the last one. */
function numbersBetween(from: number, to: number, step: number): number[] {
  const list: number[] = [];
  for (let number = from; number < to; number += step) list.push(number);
  return [...list, to];
}

/** Neighbours in a list. */
const steps = (list: readonly number[]) =>
  list.slice(1).map((to, index): readonly [number, number] => [list[index] ?? to, to]);

/**
 * The surface of the land in square tiles, each of them in several levels: a far tile can leave out points that nobody
 * would see. Two tiles beside each other can have different levels, so each has a skirt that hangs down from its edge
 * and hides the gaps between them.
 */
export function landTiles(land: Land) {
  const { columns, rows, stepX, stepZ, heights } = land;
  const onLand = landPoints(land);
  /** The lower ends of the skirts, which come after the points of the land. */
  const ends: number[] = [];
  const triangles = new GrowingList((length) => new Uint32Array(length));
  const tiles: LandTile[] = [];
  const heightOf = (column: number, row: number) => heights[row * columns + column] ?? NaN;

  /** How far the land is from a level that has only these columns and rows. */
  const errorOf = (across: readonly number[], down: readonly number[]) => {
    let most = 0;
    for (const [top, bottom] of steps(down)) {
      for (const [left, right] of steps(across)) {
        const [a, b] = [heightOf(left, top), heightOf(right, top)];
        const [c, d] = [heightOf(left, bottom), heightOf(right, bottom)];
        for (let row = top; row <= bottom; row++) {
          const v = (row - top) / (bottom - top);
          for (let column = left; column <= right; column++) {
            const u = (column - left) / (right - left);
            const height = (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
            most = Math.max(most, Math.abs(heightOf(column, row) - height));
          }
        }
      }
    }
    return most;
  };

  const addTile = (left: number, top: number) => {
    const right = Math.min(left + TILE_CELLS, columns - 1);
    const bottom = Math.min(top + TILE_CELLS, rows - 1);
    let [low, high, isWhole] = [Infinity, -Infinity, true];
    for (let row = top; row <= bottom; row++) {
      for (let column = left; column <= right; column++) {
        const height = heightOf(column, row);
        if (Number.isNaN(height)) {
          isWhole = false;
          continue;
        }
        low = Math.min(low, height);
        high = Math.max(high, height);
      }
    }
    if (low === Infinity) return;

    // Around a hole in the land each point counts.
    const kinds = (isWhole ? TILE_STEPS : TILE_STEPS.slice(0, 1)).map((step) => {
      const across = numbersBetween(left, right, step);
      const down = numbersBetween(top, bottom, step);
      return { step, across, down, error: step === 1 ? 0 : errorOf(across, down) };
    });
    const drop = 1 + 2 * Math.max(...kinds.map(({ error }) => error));
    const hanging = new Map<number, number>();
    /** The same point of the edge, lower. */
    const under = (index: number) => {
      const known = hanging.get(index);
      if (known !== undefined) return known;
      const at = (onLand.length + ends.length) / LAND_POINT_NUMBERS;
      const [x = 0, y = 0, z = 0, ...direction] = onLand.subarray(
        index * LAND_POINT_NUMBERS,
        (index + 1) * LAND_POINT_NUMBERS,
      );
      ends.push(x, y - drop, z, ...direction);
      hanging.set(index, at);
      return at;
    };

    const levels = kinds.map(({ step, across, down, error }): TileLevel => {
      const start = triangles.length;
      const isLand = (index: number) => isWhole || !Number.isNaN(heights[index] ?? NaN);
      const pairsAcross = steps(across);
      for (const [upper, lower] of steps(down)) {
        for (const [west, east] of pairsAcross) {
          const a = upper * columns + west;
          const b = lower * columns + west;
          const c = upper * columns + east;
          const d = lower * columns + east;
          if (isLand(a) && isLand(b) && isLand(c) && isLand(d)) triangles.push(a, b, c, c, b, d);
        }
      }
      // The outer edge of the map has a wall of its own.
      const edges = [
        ...(top > 0 ? steps(across).map(([a, b]) => [top * columns + a, top * columns + b]) : []),
        ...(bottom < rows - 1
          ? steps(across).map(([a, b]) => [bottom * columns + a, bottom * columns + b])
          : []),
        ...(left > 0 ? steps(down).map(([a, b]) => [a * columns + left, b * columns + left]) : []),
        ...(right < columns - 1
          ? steps(down).map(([a, b]) => [a * columns + right, b * columns + right])
          : []),
      ];
      for (const [from = 0, to = 0] of edges) {
        if (isLand(from) && isLand(to)) {
          triangles.push(from, under(from), to, to, under(from), under(to));
        }
      }
      const count = triangles.length - start;
      return { start, count, square: step * Math.max(stepX, stepZ), error };
    });
    tiles.push({
      box: {
        low: { x: left * stepX, y: low, z: top * stepZ },
        high: { x: right * stepX, y: high, z: bottom * stepZ },
      },
      levels,
    });
  };

  for (let top = 0; top < rows - 1; top += TILE_CELLS) {
    for (let left = 0; left < columns - 1; left += TILE_CELLS) addTile(left, top);
  }
  const points = new Float32Array(onLand.length + ends.length);
  points.set(onLand);
  points.set(ends, onLand.length);
  return { points, triangles: triangles.data(), tiles };
}
