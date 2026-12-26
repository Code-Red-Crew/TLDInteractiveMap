import { expect, test } from 'vitest';
import type { Terrain, TerrainBox } from '../data/terrainSchema';
import { BuildingKind } from '../enums/BuildingKind';
import { VehicleKind } from '../enums/VehicleKind';
import { readLand } from './land';
import { landShape, pairs, standingShapes, treePlaces } from './terrainShapes';

const empty: Terrain = {
  metresPerPixel: 1,
  columns: 3,
  rows: 3,
  heightStep: 1,
  heights: [10, 0, 0, 0, 0, 0, 0, 0, null],
  trees: [],
  poles: [],
  houses: [],
  caves: [],
  blocks: [],
  vehicles: [],
  wrecks: [],
  logs: [],
  tunnels: [],
  rails: [],
  walls: [],
  slabs: [],
};
const land = readLand(empty, { width: 100, height: 100 });
const heightsOf = (data: Float32Array) => [...data].filter((_, index) => index % 9 === 1);

test('takes a list two at a time', () => {
  expect(pairs([1, 2, 3, 4])).toEqual([
    { x: 1, y: 2 },
    { x: 3, y: 4 },
  ]);
});

test('leaves out the squares of the land that miss a corner', () => {
  const { corners, triangles } = landShape(land);
  expect(corners).toHaveLength(9 * 6);
  // Three of the four squares, two triangles each.
  expect(triangles).toHaveLength(3 * 2 * 3);
  expect([...triangles]).not.toContain(8);
});

test('trees stand on the land, each always in the same size', () => {
  const [x, y, z, size] = treePlaces({ trees: [20, 30] }, land);
  expect([x, y, z]).toEqual([20, 10, 30]);
  expect(size).toBeGreaterThan(0.6);
  expect(size).toBeLessThan(1.4);
  expect(treePlaces({ trees: [20, 30] }, land)[3]).toBe(size);
});

const triangle = { points: [10, 10, 30, 10, 20, 30], triangles: [0, 1, 2] };

const box: TerrainBox = [30, 30, 12, 8, 20];

test.each([
  ...[undefined, ...Object.values(BuildingKind)].map((kind): [string, Partial<Terrain>] => [
    `a ${kind ?? 'shed'}`,
    { houses: [{ box, kind }] },
  ]),
  ...Object.values(VehicleKind).map((kind): [string, Partial<Terrain>] => [
    `a ${kind}`,
    { vehicles: [{ box, kind }] },
  ]),
  ['a block', { blocks: [triangle] }],
  ['a cave', { caves: [30, 30] }],
  ['a dock', { slabs: [triangle] }],
  ['a piece of a wreck', { wrecks: [triangle] }],
  ['a track', { rails: [[10, 50, 11, 90, 50, 12]] }],
  ['a tunnel', { tunnels: [triangle] }],
  ['a wall beside a road', { walls: [triangle] }],
  ['a fallen tree', { logs: [[30, 30, 9, 1, 0]] }],
  ['a pile of logs', { logs: [[30, 30, 9, 6, 0]] }],
  ['a pole', { poles: [30, 30] }],
] satisfies [string, Partial<Terrain>][])('%s stands over the land', (_, things) => {
  const edge = standingShapes(empty, land).length;
  const shapes = standingShapes({ ...empty, ...things }, land);
  expect(shapes.length).toBeGreaterThan(edge);
  expect(Math.max(...heightsOf(shapes))).toBeGreaterThan(10);
  expect([...shapes].every(Number.isFinite)).toBe(true);
});

test('a vehicle on a bridge is over the land', () => {
  const lowest = (height?: number) => {
    const edge = standingShapes(empty, land).length;
    const vehicles = [{ box, kind: VehicleKind.Wagon, height }];
    return Math.min(
      ...heightsOf(standingShapes({ ...empty, vehicles }, land).slice(0, -edge || undefined)),
    );
  };
  expect(lowest(40)).toBeGreaterThan(39);
  expect(lowest()).toBeLessThan(12);
});

test('the door of a building is on the side of its marker', () => {
  const flat = {
    ...empty,
    houses: [{ box: [50, 50, 20, 10, 0] as TerrainBox, kind: BuildingKind.Blind, top: 16 }],
  };
  // How far things on the ground reach: the stairs, which only the side with the door has, go past the legs.
  const reach = (door: [number, number]) => {
    const [house] = flat.houses;
    const shapes = standingShapes({ ...flat, houses: house ? [{ ...house, door }] : [] }, land);
    const inner = [...shapes]
      .flatMap((value, i) =>
        i % 9 === 0 ? [{ x: value, y: shapes[i + 1] ?? 0, z: shapes[i + 2] ?? 0 }] : [],
      )
      .filter(({ x, y, z }) => y < 10.3 && Math.hypot(x - 50, z - 50) < 20);
    return {
      west: 50 - Math.min(...inner.map(({ x }) => x)),
      east: Math.max(...inner.map(({ x }) => x)) - 50,
      north: 50 - Math.min(...inner.map(({ z }) => z)),
      south: Math.max(...inner.map(({ z }) => z)) - 50,
    };
  };
  const south = reach([50, 56]);
  expect(south.south).toBeGreaterThan(south.north + 0.2);
  const west = reach([39, 50]);
  expect(west.west).toBeGreaterThan(west.east + 0.2);
});
