import { expect, test } from 'vitest';
import type { IndexedMarker } from '../data/searchIndex';
import { MarkerType } from '../enums/MarkerType';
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
  expansion: true,
};
const lamp: IndexedMarker = { id: 'lamp', type: MarkerType.FireAndLight, name: 'Lamp' };
const salt: IndexedMarker = { id: 'salt', type: MarkerType.Salt, name: 'Salt', expansion: true };
const interiors = new Map([
  ['inside', { id: 'inside', floors: [{ id: 'ground', markers: [lamp, salt] }] }],
]);
const names = (hasExpansion: boolean) =>
  placedMarkers([cabin, bunker], interiors, hasExpansion).map((placed) =>
    [placed.inside?.building.id, placed.marker.id].join('/'),
  );

test('lists what is outside and then what is in each building', () => {
  expect(names(true)).toEqual([
    '/cabin',
    '/bunker',
    'cabin/lamp',
    'cabin/salt',
    'bunker/lamp',
    'bunker/salt',
  ]);
});

test('without the expansion, leaves out what it adds and what is in its buildings', () => {
  expect(names(false)).toEqual(['/cabin', 'cabin/lamp']);
});

test('calls a marker after what the game has there', () => {
  const rifle = { ...lamp, name: 'Plain rifle', expansionName: 'Special rifle' };
  const nameIn = (hasExpansion: boolean) =>
    placedMarkers([rifle], new Map(), hasExpansion).map(({ marker }) => marker.name);
  expect(nameIn(true)).toEqual(['Special rifle']);
  expect(nameIn(false)).toEqual(['Plain rifle']);
});

test('gives markers in buildings an id of their own', () => {
  const ids = placedMarkers([cabin, bunker], interiors, true).map(placedId);
  expect(new Set(ids).size).toBe(ids.length);
});
