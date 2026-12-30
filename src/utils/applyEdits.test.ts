import { expect, test } from 'vitest';
import interiorFile from '../../e2e/interiors/sample-cabin.json';
import regionFile from '../../e2e/regions/sample-region.json';
import type { Edit, Placement } from '../data/editsSchema';
import { interiorSchema } from '../data/interiorSchema';
import { roomsSchema } from '../data/roomsSchema';
import { regionSchema } from '../data/schema';
import { terrainSchema, type Terrain } from '../data/terrainSchema';
import { EditKind } from '../enums/EditKind';
import { EditLayer } from '../enums/EditLayer';
import { FloorShape } from '../enums/FloorShape';
import { VehicleKind } from '../enums/VehicleKind';
import {
  editedInterior,
  editedRegion,
  editedRooms,
  editedTerrain,
  staleInInterior,
  staleInRegion,
} from './applyEdits';
import { wallItems } from './editItems';

const region = regionSchema.parse(regionFile);
const interior = interiorSchema.parse(interiorFile);
const model = (long: number) => ({
  spots: [0, 0, 0, long, 0, 0, 0, 0, 100],
  sides: [{ color: 0, corners: [0, 1, 2] }],
});
const bench = [10000, 500, 10000, 0, 0, 0, 100, 100, 100];
const fence = [20000, 0, 20000, 0, 0, 0, 100, 100, 100];

const terrain: Terrain = terrainSchema.parse({
  metresPerPixel: 0.5,
  columns: 2,
  rows: 2,
  heightStep: 1,
  // Ten metres higher in the east.
  heights: [0, 10, 0, 10],
  trees: [],
  poles: [],
  caves: [],
  blocks: [],
  tunnels: [],
  rails: [],
  walls: [],
  vehicles: [],
  wrecks: [],
  logs: [],
  slabs: [],
  houses: [{ box: [820, 560, 24, 16, 10], model: { of: 0, at: [0, 300, 0], turn: 100 } }],
  models: [model(200), model(300), model(400)],
  // The seat and the feet of a bench, and two fences.
  things: [
    { of: 0, places: [...bench, ...fence] },
    { of: 1, places: [...bench] },
  ],
  forest: [{ near: 0, far: 1, places: [500, 10, 500, 1000, 100, 0] }],
  loot: [
    {
      marker: 'lost-lamp',
      things: [{ of: 2, places: [12000, 60, 60000, 0, 0, 0, 100, 100, 100] }],
    },
  ],
  markerHeights: { 'lookout-rock': 30 },
});

const changed = (layer: EditLayer, item: string, to: Placement): Edit => ({
  kind: EditKind.Changed,
  layer,
  item,
  to,
});

test('without edits the files stay as they are', () => {
  expect(editedRegion(region, [])).toBe(region);
  expect(editedTerrain(terrain, region, [])).toBe(terrain);
  expect(editedInterior(interior, [])).toBe(interior);
});

test('an edit changes nothing else', () => {
  const edits = [changed(EditLayer.Markers, 'lookout-rock', { x: 1600, y: 260, height: 30 })];
  expect(editedRegion(region, edits)).toEqual(region);
  const after = editedTerrain(terrain, region, edits);
  expect(after).toEqual({ ...terrain, burnable: [], ropes: [] });
  expect(terrainSchema.safeParse(after).success).toBe(true);
});

test('markers and names move, and markers can be removed, copied and added', () => {
  const [first] = region.markers;
  if (!first) throw new Error('no marker');
  const after = editedRegion(region, [
    changed(EditLayer.Markers, 'lost-lamp', { x: 250, y: 1210 }),
    changed(EditLayer.Names, 'Sample Lake', { x: 1, y: 2 }),
    { kind: EditKind.Removed, layer: EditLayer.Markers, item: 'lost-mitten' },
    {
      kind: EditKind.Copied,
      layer: EditLayer.Markers,
      item: 'flat-stones-copy',
      copyOf: 'flat-stones',
      to: { x: 5, y: 6 },
    },
    {
      kind: EditKind.NewMarker,
      layer: EditLayer.Markers,
      item: 'new-place',
      marker: { ...first, id: 'new-place' },
      to: { x: 7, y: 8 },
    },
  ]);
  const find = (id: string) => after.markers.find((marker) => marker.id === id);
  expect(find('lost-lamp')).toMatchObject({ x: 250, y: 1210, name: 'Lost lamp' });
  expect(after.places[0]).toEqual({ name: 'Sample Lake', x: 1, y: 2 });
  expect(find('lost-mitten')).toBeUndefined();
  expect(find('flat-stones-copy')).toMatchObject({ x: 5, y: 6, name: 'Flat stones' });
  expect(find('new-place')).toMatchObject({ x: 7, y: 8, type: first.type });
  expect(regionSchema.safeParse(after).success).toBe(true);
});

test('a marker gets other data and keeps the rest', () => {
  const edits: Edit[] = [
    {
      kind: EditKind.Changed,
      layer: EditLayer.Markers,
      item: 'lost-lamp',
      to: { x: 240, y: 1200 },
      change: { set: { name: 'Found lamp', chance: 20 } },
    },
    {
      kind: EditKind.Copied,
      layer: EditLayer.Markers,
      item: 'second-cache',
      copyOf: 'buried-cache',
      to: { x: 5, y: 6 },
      change: { set: { name: 'Second cache' }, unset: ['modes'] },
    },
  ];
  const { markers } = editedRegion(region, edits);
  const [lamp, cache] = ['lost-lamp', 'buried-cache'].map((id) =>
    region.markers.find((marker) => marker.id === id),
  );
  expect(markers.find(({ id }) => id === 'lost-lamp')).toEqual({
    ...lamp,
    name: 'Found lamp',
    chance: 20,
  });
  expect(markers.at(-1)).toEqual({
    ...cache,
    modes: undefined,
    id: 'second-cache',
    name: 'Second cache',
    x: 5,
    y: 6,
  });
  // The things that lie there still go with it.
  expect(editedTerrain(terrain, region, edits).loot).toEqual(terrain.loot);
});

test('what a marker stands for goes with it, up the hill too', () => {
  const { loot, markerHeights } = editedTerrain(terrain, region, [
    // 100 metres to the east, where the land is a metre higher.
    changed(EditLayer.Markers, 'lost-lamp', { x: 440, y: 1200, height: 2.2 }),
    changed(EditLayer.Markers, 'lookout-rock', { x: 1600, y: 260, height: 31 }),
  ]);
  expect(loot?.[0]?.things[0]?.places.slice(0, 3)).toEqual([22000, 160, 60000]);
  // It is on the ground again, so no height is needed.
  expect(markerHeights).toEqual({ 'lookout-rock': 31 });
});

test('shapes at one spot are one object', () => {
  const { things } = editedTerrain(terrain, region, [
    changed(EditLayer.Things, bench.slice(0, 6).join(','), {
      x: 210,
      y: 200,
      height: 5,
      turn: 0,
      scale: 1,
    }),
  ]);
  const moved = [10500, ...bench.slice(1)];
  expect(things).toEqual([
    { of: 0, places: [...moved, ...fence] },
    { of: 1, places: moved },
  ]);
});

test('buildings, things and trees can be removed and copied', () => {
  const after = editedTerrain(terrain, region, [
    { kind: EditKind.Removed, layer: EditLayer.Things, item: fence.slice(0, 6).join(',') },
    { kind: EditKind.Removed, layer: EditLayer.Trees, item: '500,10,500' },
    {
      kind: EditKind.Copied,
      layer: EditLayer.Buildings,
      item: 'copy-1',
      copyOf: '820,560,24,16,10',
      to: { x: 900, y: 560, height: 4, turn: 100 },
    },
  ]);
  expect(after.things).toEqual([
    { of: 0, places: bench },
    { of: 1, places: bench },
  ]);
  expect(after.forest).toEqual([]);
  expect(after.houses[1]).toEqual({
    box: [900, 560, 24, 16, 100],
    model: { of: 0, at: [0, 400, 0], turn: 1000 },
  });
  expect(terrainSchema.safeParse(after).success).toBe(true);
});

test('floors keep their own edits', () => {
  const edits: Edit[] = [
    {
      kind: EditKind.Changed,
      layer: EditLayer.Markers,
      item: 'stove',
      floor: 'ground',
      to: { x: 1, y: 2 },
    },
    {
      kind: EditKind.Changed,
      layer: EditLayer.Stairs,
      item: 'ground@480,100',
      floor: 'loft',
      to: { x: 3, y: 4 },
    },
    { kind: EditKind.Removed, layer: EditLayer.Markers, item: 'stove', floor: 'loft' },
  ];
  const after = editedInterior(interior, edits);
  expect(after.floors[1]?.markers.find(({ id }) => id === 'stove')).toMatchObject({ x: 1, y: 2 });
  expect(after.floors[0]?.stairs).toEqual([{ to: 'ground', x: 3, y: 4 }]);
  expect(after.floors[2]).toEqual(interior.floors[2]);
  expect(staleInInterior(interior, undefined, edits)).toEqual([edits[2]]);
});

test('walls that were exported where they stand move one by one', () => {
  const standing = [0, 0, 0, 0, 0, 0, 100, 100, 100];
  const wall = { places: standing, turn: 0, kind: 0 };
  const rooms = roomsSchema.parse({
    floors: [
      {
        shape: 'real',
        id: 'ground',
        things: [],
        walls: [
          { ...wall, of: 0 },
          { ...wall, of: 1 },
        ],
      },
    ],
    models: [model(200), model(300)],
  });
  const [floor] = rooms.floors;
  if (floor?.shape !== FloorShape.Real) throw new Error('not the floor of the test');
  // Their spot is the middle of each: two and three metres long, one deep, 50 pixels to a metre.
  const [first] = wallItems(floor.walls ?? [], rooms.models ?? [], 1 / 50);
  expect(first?.placement).toMatchObject({ x: 50, y: 25, height: 0 });
  const edits: Edit[] = [
    {
      kind: EditKind.Changed,
      layer: EditLayer.Walls,
      item: first?.key ?? '',
      floor: 'ground',
      to: { x: 100, y: 25, height: 1, turn: 90, scale: 1 },
    },
  ];
  expect(staleInInterior(interior, rooms, edits)).toEqual([]);
  expect(editedRooms(rooms, interior, edits).floors[0]).toMatchObject({
    // Its corner was half a metre north and a metre west of the middle: now it is half a metre east and one north.
    walls: [
      { of: 0, turn: 16, places: [250, 100, -50, -900, 0, 0, 100, 100, 100] },
      { of: 1, turn: 0, places: standing },
    ],
  });
});

test('edits of what is gone are found', () => {
  const gone = changed(EditLayer.Things, '1,2,3,0,0,0', { x: 1, y: 1 });
  const known = changed(EditLayer.Trees, '500,10,500', { x: 1, y: 1 });
  expect(staleInRegion(region, terrain, [gone, known])).toEqual([gone]);
});

test('moves cave mouths, tracks and vehicles, and leaves the others as they were exported', () => {
  const map: Terrain = {
    ...terrain,
    caves: [100, 200, 300, 400],
    rails: [
      [10, 10, 5, 20, 10, 5, 30, 10, 6],
      [50, 50, 1, 60, 50, 1],
    ],
    vehicles: [{ box: [500, 500, 6, 3, 20], kind: VehicleKind.Boat }],
  };
  const edits = [
    changed(EditLayer.CaveMouths, '100,200', { x: 110, y: 205, height: 4, turn: 90 }),
    // Ten pixels to the south, a metre up and a quarter turn around its middle.
    changed(EditLayer.Rails, '10,10,5,30,10,6', { x: 20, y: 20, height: 6, turn: 90 }),
    changed(EditLayer.Buildings, '500,500,6,3,20', { x: 600, y: 500, height: 99, turn: 30 }),
  ];
  expect(staleInRegion(region, map, edits)).toEqual([]);
  expect(terrainSchema.parse(editedTerrain(map, region, edits))).toMatchObject({
    caves: [300, 400],
    mouths: [{ x: 110, y: 205, height: 4, turn: 90 }],
    rails: [
      [20, 10, 6, 20, 20, 6, 20, 30, 7],
      [50, 50, 1, 60, 50, 1],
    ],
    vehicles: [{ box: [600, 500, 6, 3, 30], kind: VehicleKind.Boat, height: 99 }],
  });
});

test('removes a cave mouth, and copies it', () => {
  const map: Terrain = { ...terrain, caves: [100, 200] };
  const target = { layer: EditLayer.CaveMouths, item: '100,200' } as const;
  const gone: Edit = { kind: EditKind.Removed, ...target };
  expect(editedTerrain(map, region, [gone]).caves).toEqual([]);
  const to = { x: 5, y: 6, height: 7, turn: 8 };
  const copy: Edit = {
    kind: EditKind.Copied,
    layer: target.layer,
    item: 'copy',
    copyOf: '100,200',
    to,
  };
  expect(editedTerrain(map, region, [copy])).toMatchObject({ caves: [100, 200], mouths: [to] });
});
