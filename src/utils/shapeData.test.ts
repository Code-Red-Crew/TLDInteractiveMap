import { expect, test } from 'vitest';
import type { TerrainModel } from '../data/terrainSchema';
import type { EditItem } from '../types/editItem';
import { buildingItems, markerItem, thingItems, treeItems } from './editItems';
import { addParts } from './partShapes';
import { flatLand } from './land';
import { paletteOf, shapeMaker } from './shapeData';
import { ShapeMesh } from './shapeMesh';

const metresPerPixel = 0.5;
const model = (long: number): TerrainModel => ({
  spots: [0, 0, 0, long, 0, 0, 0, 0, 100, 0, 50, 0],
  sides: [{ color: 255, corners: [0, 1, 2, 0, 2, 3] }],
});
const models = [model(200), model(300), model(400), model(500)];
const land = flatLand({ width: 400, height: 400 }, 1 / metresPerPixel);
const bench = [5000, 30, 6000, 300, 0, 50, 100, 200, 100];
const items: EditItem[] = [
  ...thingItems(
    [{ of: 0, places: [...bench, 9000, 0, 9000, 0, 0, 0, 100, 100, 100] }],
    models,
    metresPerPixel,
  ),
  ...buildingItems(
    [{ box: [40, 60, 8, 6, 30], model: { of: 1, at: [50, 200, -30], turn: 300 } }],
    metresPerPixel,
  ),
  ...treeItems([{ near: 2, far: 0, places: [700, 10, 800, 1500, 80, 450] }], metresPerPixel),
  markerItem(
    { id: 'body', type: 'corpse' as never, name: 'Body', x: 100, y: 100 },
    {
      metresPerPixel,
      groundAt: () => 1,
      heights: {},
      loot: [
        { marker: 'body', things: [{ of: 3, places: [5010, 110, 5020, 0, 0, 0, 100, 100, 100] }] },
      ],
      ropes: [],
    },
  ),
];

const cornersOf = (item: EditItem, to: EditItem['placement'], own: TerrainModel[]) => {
  const mesh = new ShapeMesh();
  // Its marker is no shape.
  addParts(mesh, item.at(to, item.key), { land, models: own });
  const list = mesh.data();
  return Array.from({ length: list.length / 10 }, (_, i) => [...list.slice(i * 10, i * 10 + 3)]);
};

test('lists each shape once, with what lies at markers under its name', () => {
  const shapes = paletteOf(items, models, metresPerPixel, true);
  expect(shapes.map(({ id, name }) => [id, name])).toEqual([
    ['things/0', undefined],
    ['buildings/1', undefined],
    ['trees/2', undefined],
    ['markers/3', 'Body'],
  ]);
  // What belongs to a marker is no copy of it, and nothing of another map can be one.
  expect(shapes.map(({ item }) => item !== undefined)).toEqual([true, true, true, false]);
  expect(paletteOf(items, models, metresPerPixel, false).every(({ item }) => !item)).toBe(true);
});

test.each([0, 2, 3, 4])('shape %i looks the same when it is taken to another map', (index) => {
  const item = items[index];
  if (!item) throw new Error('no item');
  const [shape] = paletteOf([item], models, metresPerPixel, false);
  if (!shape) throw new Error('no shape');
  const other: TerrainModel[] = [model(900)];
  const made = shapeMaker(other)('new', shape.data(), undefined, metresPerPixel);
  const there = { ...item.placement, turn: 0, scale: 1 };
  const before = cornersOf(item, item.placement, models);
  const after = cornersOf(made, there, other);
  expect(before.length).toBeGreaterThan(0);
  expect(after).toHaveLength(before.length);
  after.flat().forEach((number, i) => expect(number).toBeCloseTo(before.flat()[i] ?? NaN, 1));
});

test('adds a model to a map only once', () => {
  const other = [model(200)];
  const make = shapeMaker(other);
  const shape = {
    models: [model(200), model(700)],
    places: [{ of: 1, places: [0, 0, 0, 0, 0, 0, 100, 100, 100] }],
  };
  const first = make('a', shape, undefined, 1);
  make('b', shape, undefined, 1);
  expect(other).toHaveLength(2);
  expect(first.at({ x: 1, y: 2, height: 3, turn: 0, scale: 1 }, 'a').things).toEqual([
    { of: 1, places: [100, 300, 200, 0, 0, 0, 100, 100, 100] },
  ]);
});
