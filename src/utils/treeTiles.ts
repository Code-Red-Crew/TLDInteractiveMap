import { TREE_TILE } from '../constants/terrain';
import { CORNER_NUMBERS, TREE_NUMBERS } from '../constants/terrainShapes';
import type { Box3 } from '../types/space';

/** Trees that stand near each other: a part of the list of places. */
export interface TreeTile {
  box: Box3;
  /** The first of its trees, and how many it has. */
  start: number;
  count: number;
  /** Metres of its highest tree. */
  highest: number;
}

/** How much room a tree of size 1 takes up around its foot. */
export interface TreeRoom {
  low: number;
  high: number;
  /** To the side. */
  reach: number;
}

/** The room of a shape that `ShapeMesh` made. */
export function roomOf(shape: Float32Array): TreeRoom {
  const room = { low: 0, high: 0, reach: 0 };
  for (let i = 0; i < shape.length; i += CORNER_NUMBERS) {
    const [x = 0, y = 0, z = 0] = shape.subarray(i, i + 3);
    room.low = Math.min(room.low, y);
    room.high = Math.max(room.high, y);
    room.reach = Math.max(room.reach, Math.hypot(x, z));
  }
  return room;
}

/** Puts the trees of one kind in order, tile by tile, so that a view draws only those in it. */
export function treeTiles(places: Float32Array, room: TreeRoom) {
  const groups = new Map<string, number[][]>();
  for (let at = 0; at < places.length; at += TREE_NUMBERS) {
    const tree = [...places.subarray(at, at + TREE_NUMBERS)];
    const [x = 0, , z = 0] = tree;
    const key = `${Math.floor(x / TREE_TILE)} ${Math.floor(z / TREE_TILE)}`;
    const group = groups.get(key);
    if (group) group.push(tree);
    else groups.set(key, [tree]);
  }
  let start = 0;
  const tiles = [...groups.values()].map((trees): TreeTile => {
    const low = { x: Infinity, y: Infinity, z: Infinity };
    const high = { x: -Infinity, y: -Infinity, z: -Infinity };
    let largest = 0;
    for (const [x = 0, y = 0, z = 0, size = 0, , wide = 1] of trees) {
      const reach = size * wide * room.reach;
      low.x = Math.min(low.x, x - reach);
      low.y = Math.min(low.y, y + size * room.low);
      low.z = Math.min(low.z, z - reach);
      high.x = Math.max(high.x, x + reach);
      high.y = Math.max(high.y, y + size * room.high);
      high.z = Math.max(high.z, z + reach);
      largest = Math.max(largest, size);
    }
    const tile = { box: { low, high }, start, count: trees.length };
    start += trees.length;
    return { ...tile, highest: largest * room.high };
  });
  return { places: new Float32Array([...groups.values()].flat(2)), tiles };
}
