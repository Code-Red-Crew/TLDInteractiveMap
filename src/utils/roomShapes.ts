import { ROOM_COLORS as COLORS, ROOM_SIZES as SIZES } from '../constants/rooms';
import type { Room } from '../data/roomsSchema';
import type { Point } from '../types/geometry';
import type { Land } from '../types/space';
import { addFurniture } from './furnitureShapes';
import { findLeaning, type LeaningWall } from './leaningWalls';
import { ShapeFrame, type Span } from './shapeFrame';
import { ShapeMesh } from './shapeMesh';

type Wall = Room['low'][number];

/** The middle of a wall as a frame that goes along it, and half of its length and thickness. */
function wallFrame(mesh: ShapeMesh, wall: Wall, metresPerPixel: number) {
  const [fromX, fromY, toX, toY, thickness] = wall;
  const [x0, y0] = [fromX * metresPerPixel, fromY * metresPerPixel];
  const [x1, y1] = [toX * metresPerPixel, toY * metresPerPixel];
  const half = (thickness * metresPerPixel) / 2;
  const reach = Math.hypot(x1 - x0, y1 - y0) / 2;
  const angle = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
  const frame = new ShapeFrame(mesh, { x: (x0 + x1) / 2, z: (y0 + y1) / 2, angle });
  return { frame, reach, half };
}

function addWall(mesh: ShapeMesh, wall: Wall, heights: Span, metresPerPixel: number) {
  const { frame, reach, half } = wallFrame(mesh, wall, metresPerPixel);
  frame.box([-reach, reach], [-half, half], heights, COLORS.wall, COLORS.wallTop);
}

/** A wall that goes from its lower line through its higher one, up to where the walls are cut off. */
function addLeaning(mesh: ShapeMesh, { top, out }: LeaningWall, metresPerPixel: number) {
  const { frame, reach, half } = wallFrame(mesh, top, metresPerPixel);
  const [low, high] = SIZES.cuts;
  const foot = out * metresPerPixel;
  const head = (-foot * (SIZES.wall - high)) / (high - low);
  const ring = (v: number, y: number) =>
    [
      frame.at(-reach, v - half, y),
      frame.at(reach, v - half, y),
      frame.at(reach, v + half, y),
      frame.at(-reach, v + half, y),
    ] as const;
  const [a, b, c, d] = ring(foot, low);
  const [e, f, g, h] = ring(head, SIZES.wall);
  mesh.quad(a, e, f, b, COLORS.wall);
  mesh.quad(b, f, g, c, COLORS.wall);
  mesh.quad(c, g, h, d, COLORS.wall);
  mesh.quad(d, h, e, a, COLORS.wall);
  mesh.quad(e, h, g, f, COLORS.wallTop);
}

/**
 * Steps from one spot to another. A staircase that turns has its landing in the corner that is farther from the middle of
 * the floor, as stairs follow the walls.
 */
function addStairs(mesh: ShapeMesh, { from, to, rise }: Room['stairs'][number], land: Land) {
  const metres = ([x, y]: readonly [number, number]): Point => ({
    x: x * land.metresPerPixel,
    y: y * land.metresPerPixel,
  });
  const [start, end] = [metres(from), metres(to)];
  const middle = { x: land.width / 2, y: land.depth / 2 };
  const awayFromMiddle = ({ x, y }: Point) => Math.hypot(x - middle.x, y - middle.y);
  const corners = [
    { x: start.x, y: end.y },
    { x: end.x, y: start.y },
  ].sort((a, b) => awayFromMiddle(b) - awayFromMiddle(a));
  const isStraight = Math.min(Math.abs(end.x - start.x), Math.abs(end.y - start.y)) < 1;
  const path = isStraight || !corners[0] ? [start, end] : [start, corners[0], end];
  const flights = path.slice(1).map((next, index) => {
    const before = path[index] ?? next;
    return { before, next, length: Math.hypot(next.x - before.x, next.y - before.y) };
  });
  const whole = flights.reduce((sum, { length }) => sum + length, 0);
  const steps = Math.max(2, Math.round(Math.abs(rise) / SIZES.step));
  const depth = whole / steps;
  let gone = 0;
  for (const { before, next, length } of flights) {
    const angle = (Math.atan2(next.y - before.y, next.x - before.x) * 180) / Math.PI;
    const frame = new ShapeFrame(mesh, { x: before.x, z: before.y, angle });
    const half = SIZES.stairsWidth / 2;
    for (let at = 0; at < length - depth / 2; at += depth) {
      const height = (rise * (gone + at + depth)) / whole;
      if (height > SIZES.stairs) break;
      const heights: Span = rise > 0 ? [0, height] : [height - SIZES.step, height];
      frame.box([at, at + depth], [-half, half], heights, COLORS.stairs, COLORS.stairsTop);
    }
    gone += length;
  }
}

/** The walls, stairs and furniture of a floor. The floor itself is its surface, see `floorPicture`. */
export function roomShapes(room: Room, land: Land): Float32Array {
  const mesh = new ShapeMesh();
  const { metresPerPixel } = land;
  const { leaning, knees, upright } = findLeaning(room, 1 / metresPerPixel);
  for (const wall of room.low) {
    const top = knees.has(wall) ? SIZES.cuts[0] : SIZES.sill;
    addWall(mesh, wall, [-SIZES.slab, top], metresPerPixel);
  }
  for (const wall of upright) addWall(mesh, wall, [SIZES.sill, SIZES.wall], metresPerPixel);
  for (const wall of leaning) addLeaning(mesh, wall, metresPerPixel);
  for (const [x, y, size, isHigh] of room.posts) {
    const half = Math.max(size * metresPerPixel, SIZES.post) / 2;
    const frame = new ShapeFrame(mesh, { x: x * metresPerPixel, z: y * metresPerPixel, angle: 0 });
    frame.box(
      [-half, half],
      [-half, half],
      [-SIZES.slab, isHigh ? SIZES.wall : SIZES.sill],
      COLORS.woodDark,
      isHigh ? COLORS.wallTop : COLORS.wood,
    );
  }
  for (const stairs of room.stairs) addStairs(mesh, stairs, land);
  for (const furniture of room.furniture) {
    const [x, y, , , angle] = furniture.box;
    const frame = new ShapeFrame(mesh, { x: x * metresPerPixel, z: y * metresPerPixel, angle });
    addFurniture(frame, furniture, metresPerPixel);
  }
  return mesh.data();
}
