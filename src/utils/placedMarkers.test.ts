import { expect, test } from 'vitest';
import type { IndexedMarker } from '../data/searchIndex';
import { Expansion } from '../enums/Expansion';
import { MarkerType } from '../enums/MarkerType';
import type { OwnedExpansions } from './ownedExpansions';
import { placedId, placedMarkers } from './placedMarkers';

const cabin: IndexedMarker = {
  id: 'cabin',
  type: MarkerType.Building,
  name: 'Cabin',
  interior: 'inside',
};
const bunker: IndexedMarker = {
  ...cabin,
  id: 'bunker',
  type: MarkerType.Bunker,
  expansion: Expansion.FarTerritory,
};
const lamp: IndexedMarker = { id: 'lamp', type: MarkerType.FireAndLight, name: 'Lamp' };
const salt: IndexedMarker = {
  id: 'salt',
  type: MarkerType.Salt,
  name: 'Salt',
  expansion: Expansion.FarTerritory,
};
const interiors = new Map([
  ['inside', { id: 'inside', floors: [{ id: 'ground', markers: [lamp, salt] }] }],
]);
const all: OwnedExpansions = new Set(Object.values(Expansion));
const none: OwnedExpansions = new Set();
const names = (owned: OwnedExpansions) =>
  placedMarkers([cabin, bunker], interiors, owned).map((placed) =>
    [placed.inside?.building.id, placed.marker.id].join('/'),
  );

test('lists what is outside and then what is in each building', () => {
  expect(names(all)).toEqual([
    '/cabin',
    '/bunker',
    'cabin/lamp',
    'cabin/salt',
    'bunker/lamp',
    'bunker/salt',
  ]);
});

test('without the expansion, leaves out what it adds and what is in its buildings', () => {
  expect(names(none)).toEqual(['/cabin', 'cabin/lamp']);
});

test('leaves out only what the missing expansion adds', () => {
  expect(names(new Set([Expansion.IronRoad]))).toEqual(names(none));
  expect(names(new Set([Expansion.FarTerritory]))).toEqual(names(all));
});

test('calls a marker after what the game has there', () => {
  const rifle = { ...lamp, name: 'Plain rifle', expansionName: 'Special rifle' };
  const nameIn = (owned: OwnedExpansions) =>
    placedMarkers([rifle], new Map(), owned).map(({ marker }) => marker.name);
  expect(nameIn(all)).toEqual(['Special rifle']);
  expect(nameIn(none)).toEqual(['Plain rifle']);
});

test('gives markers in buildings an id of their own', () => {
  const ids = placedMarkers([cabin, bunker], interiors, all).map(placedId);
  expect(new Set(ids).size).toBe(ids.length);
});
