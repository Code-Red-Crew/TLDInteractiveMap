import { expect, test } from 'vitest';
import { CORNER_NUMBERS } from '../constants/terrainShapes';
import type { TerrainModel } from '../data/terrainSchema';
import { ShapeMesh } from './shapeMesh';
import { addThing } from './thingShapes';

/** One triangle: at the middle, a metre to the east and two metres up. */
const model: TerrainModel = {
  spots: [0, 0, 0, 100, 0, 0, 0, 200, 0],
  sides: [{ color: 0xff0000, corners: [0, 1, 2] }],
};

function corners(places: number[], of = 0) {
  const mesh = new ShapeMesh();
  addThing(mesh, { of, places }, [model]);
  const data = mesh.data();
  return Array.from({ length: data.length / CORNER_NUMBERS }, (_, i) =>
    [...data.slice(CORNER_NUMBERS * i, CORNER_NUMBERS * i + 3)].map(
      (value) => Math.round(value * 100) / 100 + 0,
    ),
  );
}

const size = [100, 100, 100];

test('stands in each of its places', () => {
  expect(corners([1000, 500, 2000, 0, 0, 0, ...size, 3000, 500, 0, 0, 0, 0, ...size])).toEqual([
    [10, 5, 20],
    [11, 5, 20],
    [10, 7, 20],
    [30, 5, 0],
    [31, 5, 0],
    [30, 7, 0],
  ]);
});

test('has its own size along each side', () => {
  expect(corners([0, 0, 0, 0, 0, 0, 300, 50, 100])).toEqual([
    [0, 0, 0],
    [3, 0, 0],
    [0, 1, 0],
  ]);
});

test.each([
  ['the upright axis', [900, 0, 0], [0, 0, -1], [0, 2, 0]],
  ['the axis to the east', [0, 900, 0], [1, 0, 0], [0, 0, 2]],
  ['the axis to the south', [0, 0, 900], [0, 1, 0], [-2, 0, 0]],
  // The last one first: up goes to the west, and stays level when it is turned around.
  ['two of them', [900, 0, 900], [0, 1, 0], [0, 0, 2]],
])('turns around %s', (_, turns, east, up) => {
  expect(corners([0, 0, 0, ...turns, ...size])).toEqual([[0, 0, 0], east, up]);
});

test('draws nothing without its shape', () => {
  expect(corners([0, 0, 0, 0, 0, 0, ...size], 3)).toEqual([]);
});
