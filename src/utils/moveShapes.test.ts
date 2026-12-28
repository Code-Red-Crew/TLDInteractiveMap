import { expect, test } from 'vitest';
import type { TerrainHouse } from '../data/terrainSchema';
import { addBuilding } from './buildingShapes';
import { movedHouse, movedThing, movedTree, movedWallTurn, shiftBetween } from './moveShapes';
import { ShapeMesh } from './shapeMesh';
import { addThing } from './thingShapes';

const from = { x: 100, y: 100, height: 5, turn: 0, scale: 1 };
const metresPerPixel = 0.5;

/** The corners of what is drawn, rounded to centimetres. */
const cornersOf = (draw: (mesh: ShapeMesh) => void) => {
  const mesh = new ShapeMesh();
  draw(mesh);
  const list = mesh.data();
  return Array.from({ length: list.length / 10 }, (_, i) => [...list.slice(i * 10, i * 10 + 3)]);
};

const model = {
  spots: [0, 0, 0, 200, 0, 0, 0, 0, 100],
  sides: [{ color: 0, corners: [0, 1, 2] }],
};

test('a thing goes to its new spot and turns clockwise', () => {
  const place = [5000, 500, 5000, 0, 0, 0, 100, 100, 100];
  const shift = shiftBetween(from, { ...from, x: 120, height: 6, turn: 90 }, metresPerPixel);
  const [corner, east, south] = cornersOf((mesh) =>
    addThing(mesh, { of: 0, places: movedThing(shift, place) }, [model]),
  );
  expect(corner).toEqual([60, 6, 50]);
  // What was in the east is in the south now, and what was in the south is in the west.
  expect(east?.map((n) => Math.round(n * 100) / 100)).toEqual([60, 6, 52]);
  expect(south?.map((n) => Math.round(n * 100) / 100)).toEqual([59, 6, 50]);
});

test('a thing beside the middle goes around it and away from it', () => {
  const place = [5200, 500, 5000, 0, 0, 0, 100, 100, 50];
  const shift = shiftBetween(from, { ...from, turn: 180, scale: 2 }, metresPerPixel);
  expect(movedThing(shift, place)).toEqual([4600, 500, 5000, -1800, 0, 0, 200, 200, 100]);
});

test('walls keep one of the 64 sides that they can look to', () => {
  const turnBy = (turn: number) => shiftBetween(from, { ...from, turn }, metresPerPixel);
  expect(movedWallTurn(turnBy(90), 0)).toBe(16);
  expect(movedWallTurn(turnBy(180), 48)).toBe(16);
  expect(movedWallTurn(turnBy(-90), 0)).toBe(48);
});

test('a tree keeps how wide it is for its size', () => {
  const shift = shiftBetween(from, { ...from, y: 102, turn: 10, scale: 1.5 }, metresPerPixel);
  expect(movedTree(shift, [500, 50, 500, 1000, 110, 0])).toEqual([500, 50, 510, 1500, 110, 100]);
});

test('all parts of a building go with it as one', () => {
  const house: TerrainHouse = {
    box: [100, 100, 20, 10, 0],
    blocks: [
      {
        box: [104, 100, 8, 8, 0],
        roof: 'gable' as never,
        eaves: 7,
        ridge: 8,
        base: 5,
        walls: [
          {
            inset: 0.2,
            bands: [
              [6, 255, 0, 0],
              [null, 128, 0, 0],
            ],
          },
          null,
          null,
          null,
        ],
      },
    ],
    pieces: [100, 550, 0, 100, 20, 10, 0, 0, 0, 255, 0],
    wheels: [100, 540, 100, 40, 20, 0, 255, 0],
    rounds: [
      {
        at: [300, 0],
        levels: [
          [500, 50],
          [600, 50],
        ],
        bands: [[null, 255, 0, 0]],
        top: [255, 0, 0],
      },
    ],
    hulls: [
      {
        around: 3,
        spots: [0, 500, 0, 0, 600, 0, -1, -1, -1, 100, 500, 0, 100, 600, 0, 100, 600, 50],
        colors: [1, 1, 1],
      },
    ],
    model: { of: 0, at: [200, 500, 0], turn: 0 },
  };
  const ground = () => ({ low: 5, high: 5 });
  const draw = (one: TerrainHouse) =>
    cornersOf((mesh) => addBuilding(mesh, one, metresPerPixel, ground, [model]));
  const shift = shiftBetween(from, { ...from, x: 140, height: 8, turn: 90 }, metresPerPixel);
  const before = draw(house);
  const after = draw(movedHouse(shift, house));
  expect(after).toHaveLength(before.length);
  // Where the corner is after the move: a quarter turn around 50, 50, then 20 metres east and 3 up. Round shapes have
  // their corners elsewhere after a turn, so each corner only has to be on the shape's circle.
  const wanted = before.map(([x = 0, y = 0, z = 0]) => [70 - (z - 50), y + 3, 50 + (x - 50)]);
  after.forEach((corner, index) => {
    const nearest = Math.min(
      ...wanted.map((spot) => Math.hypot(...spot.map((n, axis) => n - (corner[axis] ?? 0)))),
    );
    expect(nearest, `corner ${index}`).toBeLessThan(0.02);
  });
});
