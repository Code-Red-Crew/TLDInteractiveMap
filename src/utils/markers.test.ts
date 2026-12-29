import { expect, test } from 'vitest';
import type { Fact } from '../data/factSchema';
import { FactKind } from '../enums/FactKind';
import { MARKER_GROUPS, MARKER_TYPES } from '../constants/markers';
import { ALL_MODES } from '../constants/modes';
import type { Marker } from '../data/schema';
import { MarkerType } from '../enums/MarkerType';
import { SurvivalMode } from '../enums/SurvivalMode';
import { MarkerGroup } from '../enums/MarkerGroup';
import { RandomKind } from '../enums/RandomKind';
import {
  countTypes,
  markersInMode,
  markersOfTypes,
  hasRandomLoot,
  mayBeMissing,
  showsExactly,
  typesInGroup,
  typesInGroupWithMarkers,
} from './markers';

const cave: Marker = { id: 'cave', type: MarkerType.Cave, name: 'Cave', x: 0, y: 0 };
const safe: Marker = {
  id: 'safe',
  type: MarkerType.Safe,
  name: 'Safe',
  modes: [SurvivalMode.Pilgrim, SurvivalMode.Voyageur],
  x: 0,
  y: 0,
};
const markers = [cave, safe];

test('every group has types and every type is in exactly one group', () => {
  const groups = MARKER_GROUPS.map(typesInGroup);
  expect(groups.every((types) => types.length > 0)).toBe(true);
  expect(groups.flat().sort()).toEqual([...MARKER_TYPES].sort());
});

test.each([
  [MarkerGroup.Shelter, [MarkerType.Cave]],
  [MarkerGroup.Loot, [MarkerType.Safe]],
  [MarkerGroup.Wildlife, []],
] as const)('group "%s" lists only the types that have markers', (group, expected) => {
  expect(typesInGroupWithMarkers(group, markers)).toEqual(expected);
});

test.each([
  [ALL_MODES, markers],
  [SurvivalMode.Pilgrim, markers],
  [SurvivalMode.Interloper, [cave]],
] as const)('mode "%s" shows the right markers', (mode, expected) => {
  expect(markersInMode(markers, mode)).toEqual(expected);
});

test('markersOfTypes keeps only the chosen types', () => {
  expect(markersOfTypes(markers, new Set([MarkerType.Safe]))).toEqual([safe]);
  expect(markersOfTypes(markers, new Set())).toEqual([]);
});

test('a marker with a chance or a random group may be missing', () => {
  expect(mayBeMissing(cave)).toBe(false);
  expect(mayBeMissing({ ...cave, chance: 16 })).toBe(true);
  expect(mayBeMissing({ ...cave, random: { kind: RandomKind.Spots, of: 2, counts: {} } })).toBe(
    true,
  );
});

test('compares what is shown only among the types that are listed', () => {
  const visible = new Set([MarkerType.Cave, MarkerType.Deer]);
  const listed = [MarkerType.Cave, MarkerType.Safe];
  expect(showsExactly([MarkerType.Cave], visible, listed)).toBe(true);
  expect(showsExactly([MarkerType.Cave, MarkerType.Safe], visible, listed)).toBe(false);
  expect(showsExactly([], visible, listed)).toBe(false);
});

const gives: Fact = { kind: FactKind.Gives, items: [{ name: 'Stick' }, { name: 'Cloth' }] };
const someOf = (...names: string[]): Fact => ({
  kind: FactKind.SomeOf,
  count: [1, 2],
  items: names.map((name) => ({ name })),
});

test.each([
  ['a container with a loot list', { loot: 'list' }, true],
  ['one of several items', { facts: [someOf('Cloth', 'Newsprint')] }, true],
  ['one kind of item', { facts: [someOf('Flare Shell')] }, false],
  ['anything else', { facts: [gives] }, false],
  ['no text', {}, false],
])('random loot: %s', (_, marker, isRandom) => {
  expect(hasRandomLoot(marker)).toBe(isRandom);
});

test('counts the markers of each type, in the order asked for', () => {
  const types = [MarkerType.Bear, MarkerType.Safe, MarkerType.Cave];
  expect(countTypes([cave, safe, cave], types)).toEqual([
    { type: MarkerType.Safe, count: 1 },
    { type: MarkerType.Cave, count: 2 },
  ]);
});
