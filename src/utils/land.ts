import { FLAT_POINTS, LAND_SCALE, ROOM_SCALE, SIGHT_SLACK, SIGHT_STEP } from '../constants/terrain';
import type { Terrain } from '../data/terrainSchema';
import type { Point, Size } from '../types/geometry';
import type { Land, Position3 } from '../types/space';

/** Reads the grid of heights of a 3D map. */
export function readLand(
  {
    columns,
    rows,
    heightStep,
    heights,
    metresPerPixel,
  }: Pick<Terrain, 'columns' | 'rows' | 'heightStep' | 'heights' | 'metresPerPixel'>,
  image: Size,
  scale = LAND_SCALE,
): Land {
  const read = new Float32Array(heights.length);
  let lowest = Infinity;
  let highest = -Infinity;
  heights.forEach((difference, index) => {
    if (difference === null) {
      read[index] = NaN;
      return;
    }
    const before = read[index % columns === 0 ? index - columns : index - 1] ?? 0;
    const height = (Number.isNaN(before) ? 0 : before) + difference * heightStep;
    read[index] = height;
    lowest = Math.min(lowest, height);
    highest = Math.max(highest, height);
  });
  const width = image.width * metresPerPixel;
  const depth = image.height * metresPerPixel;
  return {
    columns,
    rows,
    stepX: width / (columns - 1),
    stepZ: depth / (rows - 1),
    width,
    depth,
    metresPerPixel,
    heights: read,
    lowest,
    highest,
    scale,
  };
}

/** The ground of a floor plan: level, at a height of 0 or `level` metres. */
export function flatLand({ width, height }: Size, pixelsPerMetre: number, level = 0): Land {
  const [metresWide, metresDeep] = [width / pixelsPerMetre, height / pixelsPerMetre];
  return {
    columns: FLAT_POINTS,
    rows: FLAT_POINTS,
    stepX: metresWide / (FLAT_POINTS - 1),
    stepZ: metresDeep / (FLAT_POINTS - 1),
    width: metresWide,
    depth: metresDeep,
    metresPerPixel: 1 / pixelsPerMetre,
    heights: new Float32Array(FLAT_POINTS * FLAT_POINTS).fill(level),
    lowest: level,
    highest: level,
    scale: ROOM_SCALE,
  };
}

/** The height of the land at a spot. NaN where there is none. Spots past an edge have the height of the edge. */
export function heightAt(land: Land, x: number, z: number): number {
  const { columns, rows, stepX, stepZ, heights } = land;
  const column = Math.min(Math.max(x / stepX, 0), columns - 1);
  const row = Math.min(Math.max(z / stepZ, 0), rows - 1);
  const left = Math.min(Math.floor(column), columns - 2);
  const top = Math.min(Math.floor(row), rows - 2);
  const [across, down] = [column - left, row - top];
  const index = top * columns + left;
  const at = (offset: number) => heights[index + offset] ?? NaN;
  return (
    (at(0) * (1 - across) + at(1) * across) * (1 - down) +
    (at(columns) * (1 - across) + at(columns + 1) * across) * down
  );
}

/** The same, with the lowest land of the map where there is none, for things that have to be somewhere. */
export function groundAt(land: Land, x: number, z: number): number {
  const height = heightAt(land, x, z);
  return Number.isNaN(height) ? land.lowest : height;
}

/** Where a spot of the map is on the land. */
export function onLand(land: Land, { x, y }: Point): Position3 {
  const position = { x: x * land.metresPerPixel, z: y * land.metresPerPixel };
  return { ...position, y: groundAt(land, position.x, position.z) };
}

/** Where a line from `from` first meets the land. Undefined when it goes past it. */
export function hitLand(
  land: Land,
  from: Position3,
  direction: Position3,
  reach: number,
): Position3 | undefined {
  const at = (distance: number): Position3 => ({
    x: from.x + direction.x * distance,
    y: from.y + direction.y * distance,
    z: from.z + direction.z * distance,
  });
  const isUnder = ({ x, y, z }: Position3) =>
    x >= 0 && z >= 0 && x <= land.width && z <= land.depth && y <= heightAt(land, x, z);

  const step = Math.min(land.stepX, land.stepZ);
  for (let distance = 0; distance <= reach; distance += step) {
    if (!isUnder(at(distance))) continue;
    let [over, under] = [Math.max(distance - step, 0), distance];
    for (let halving = 0; halving < 10; halving++) {
      const middle = (over + under) / 2;
      if (isUnder(at(middle))) under = middle;
      else over = middle;
    }
    return at(under);
  }
  return undefined;
}

/** Whether no land lies between two points. */
export function isInSight(land: Land, eye: Position3, spot: Position3): boolean {
  const away = { x: spot.x - eye.x, y: spot.y - eye.y, z: spot.z - eye.z };
  const distance = Math.hypot(away.x, away.y, away.z);
  // Over the highest land nothing is in the way.
  const isFalling = away.y < 0;
  const start =
    isFalling && eye.y > land.highest ? ((eye.y - land.highest) / -away.y) * distance : 0;
  for (let gone = start; gone < distance - SIGHT_SLACK; gone += SIGHT_STEP) {
    const part = gone / distance;
    const x = eye.x + away.x * part;
    const z = eye.z + away.z * part;
    if (x < 0 || z < 0 || x > land.width || z > land.depth) continue;
    if (eye.y + away.y * part < heightAt(land, x, z)) return false;
  }
  return true;
}

/**
 * Where something stands when the point that it was taken at is under a ray, and it stays as high over the land as
 * before. `held` is that point from the spot that it stands on; `lift` is how high that spot is over the land.
 * Undefined when the ray goes past it.
 */
export function carriedTo(
  land: Land,
  from: Position3,
  direction: Position3,
  { held, lift }: { held: Position3; lift: number },
  reach: number,
): Position3 | undefined {
  const at = (distance: number): Position3 => ({
    x: from.x + direction.x * distance - held.x,
    y: from.y + direction.y * distance - held.y,
    z: from.z + direction.z * distance - held.z,
  });
  const isUnder = ({ x, y, z }: Position3) => y <= groundAt(land, x, z) + lift;
  const isOnMap = ({ x, z }: Position3) => x >= 0 && z >= 0 && x <= land.width && z <= land.depth;

  const step = Math.min(land.stepX, land.stepZ) / 2;
  for (let distance = 0; distance <= reach; distance += step) {
    const spot = at(distance);
    if (!isOnMap(spot) || !isUnder(spot)) continue;
    let [over, under] = [Math.max(distance - step, 0), distance];
    for (let halving = 0; halving < 12; halving++) {
      const middle = (over + under) / 2;
      if (isUnder(at(middle))) under = middle;
      else over = middle;
    }
    const { x, z } = at(under);
    return { x, y: groundAt(land, x, z) + lift, z };
  }
  return undefined;
}
