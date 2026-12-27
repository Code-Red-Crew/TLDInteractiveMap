import { CORNER_NUMBERS } from '../constants/terrainShapes';
import { expect, test } from 'vitest';
import type { Terrain, TerrainBox } from '../data/terrainSchema';
import { VehicleKind } from '../enums/VehicleKind';
import { readLand } from './land';
import { pairs, standingShapes, stateShapes } from './terrainShapes';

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
const heightsOf = (data: Float32Array) =>
  [...data].filter((_, index) => index % CORNER_NUMBERS === 1);

test('takes a list two at a time', () => {
  expect(pairs([1, 2, 3, 4])).toEqual([
    { x: 1, y: 2 },
    { x: 3, y: 4 },
  ]);
});

const triangle = { points: [10, 10, 30, 10, 20, 30], triangles: [0, 1, 2] };

const box: TerrainBox = [30, 30, 12, 8, 20];

test.each([
  ['a building that was not measured', { houses: [{ box }] }],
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

test('a state of a place has its own buildings', () => {
  const nothing = { houses: [], things: [] };
  expect(stateShapes(empty, land, nothing)).toHaveLength(0);
  expect(stateShapes(empty, land, { ...nothing, houses: [{ box }] }).length).toBeGreaterThan(0);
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
