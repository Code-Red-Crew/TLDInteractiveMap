import { expect, test } from 'vitest';
import { ALL_MODES } from '../constants/modes';
import type { IndexedInterior, IndexedMarker } from '../data/searchIndex';
import { Expansion } from '../enums/Expansion';
import { MarkerType } from '../enums/MarkerType';
import { RandomKind } from '../enums/RandomKind';
import { SurvivalMode } from '../enums/SurvivalMode';
import { placedId, placedMarkers } from './placedMarkers';
import { randomGroupOf } from './randomGroup';

const thing = (id: string, group?: string, modes?: SurvivalMode[]): IndexedMarker => ({
  id,
  type: MarkerType.Tool,
  name: id,
  modes,
  random: group ? { kind: RandomKind.Spots, group, of: 3, counts: {} } : undefined,
});
const building = (id: string, interior: string): IndexedMarker => ({
  id,
  type: MarkerType.Building,
  name: id,
  interior,
});
const interior = (id: string, markers: IndexedMarker[]): [string, IndexedInterior] => [
  id,
  { id, floors: [{ id: 'ground', markers }] },
];
const placed = placedMarkers(
  [
    thing('axe', 'tools'),
    thing('saw', 'tools', [SurvivalMode.Pilgrim]),
    thing('rope', 'ropes'),
    thing('stone'),
    building('hut', 'hut'),
    building('north', 'cabin'),
    building('south', 'cabin'),
  ],
  new Map([
    interior('hut', [thing('hammer', 'tools')]),
    interior('cabin', [thing('bed-1', 'beds'), thing('bed-2', 'beds')]),
  ]),
  new Set(Object.values(Expansion)),
);
const idsOf = (id: string, mode: SurvivalMode | typeof ALL_MODES = ALL_MODES) =>
  randomGroupOf(id, placed, mode).map(placedId);

test('finds the whole group on the map and inside buildings, from any of its markers', () => {
  expect(idsOf('axe')).toEqual(['axe', 'saw', 'hut/hammer']);
  expect(idsOf('hut/hammer')).toEqual(idsOf('axe'));
});

test('leaves out what the difficulty does not have', () => {
  expect(idsOf('axe', SurvivalMode.Stalker)).toEqual(['axe', 'hut/hammer']);
});

test('buildings with the same plan have groups of their own', () => {
  expect(idsOf('south/bed-1')).toEqual(['south/bed-1', 'south/bed-2']);
});

test('is empty for a marker without a group, and for an unknown one', () => {
  expect(idsOf('stone')).toEqual([]);
  expect(idsOf('nothing')).toEqual([]);
});

test('gives only markers of the same name when there are others', () => {
  const rifle = (id: string) => ({ ...thing(id, 'guns'), name: 'Rifle' });
  const spots = placedMarkers(
    [rifle('one'), thing('ammunition', 'guns'), rifle('two')],
    new Map(),
    new Set(Object.values(Expansion)),
  );
  const idsFrom = (id: string) => randomGroupOf(id, spots, ALL_MODES).map(placedId);
  expect(idsFrom('one')).toEqual(['one', 'two']);
  expect(idsFrom('ammunition')).toEqual(['one', 'ammunition', 'two']);
});
