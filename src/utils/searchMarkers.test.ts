import { expect, test } from 'vitest';
import { MAX_SEARCH_RESULTS } from '../constants/search';
import type { Interior } from '../data/interiorSchema';
import type { Marker, Region } from '../data/schema';
import { FloorKind } from '../enums/FloorKind';
import { MarkerType } from '../enums/MarkerType';
import { searchMarkers } from './searchMarkers';

const marker = (id: string, name: string, type: MarkerType): Marker => ({
  id,
  name,
  type,
  x: 0,
  y: 0,
});
const region = (id: string, markers: Marker[]): Region => ({
  id,
  name: id,
  image: { src: 'maps/test.webp', width: 100, height: 100 },
  places: [],
  markers,
});
const regions = [
  region('first', [
    marker('old-cabin', 'Old cabin', MarkerType.Building),
    marker('cafe', "Élan's Café", MarkerType.Building),
  ]),
  region('second', [
    marker('cabin-cave', 'Cabin hideout', MarkerType.Cave),
    marker('lake', 'Lake', MarkerType.FishingSpot),
  ]),
];
const interiors = new Map<string, Interior>();
const find = (query: string) =>
  searchMarkers(regions, interiors, query).map((result) => result.marker.id);

test.each([
  ['names in every region, best match first', 'cabin', ['cabin-cave', 'old-cabin']],
  ['any letter case', 'LAKE', ['lake']],
  ['without accents or apostrophes', 'elans cafe', ['cafe']],
  ['types', 'fishing', ['lake']],
  ['text inside a word', 'deou', ['cabin-cave']],
  ['groups', 'shelter', ['old-cabin', 'cafe', 'cabin-cave']],
  ['words of the name and type in any order', 'cave hideout', ['cabin-cave']],
  ['nothing when a word is missing', 'cabin lake', []],
  ['nothing for an empty query', '  ', []],
])('finds %s', (_, query, ids) => {
  expect(find(query)).toEqual(ids);
});

test('says which region a marker is in', () => {
  expect(searchMarkers(regions, interiors, 'lake')[0]?.region.id).toBe('second');
});

test('limits the number of results', () => {
  const many = Array.from({ length: MAX_SEARCH_RESULTS + 5 }, (_, i) =>
    marker(`cave-${i}`, `Cave ${i}`, MarkerType.Cave),
  );
  expect(searchMarkers([region('big', many)], interiors, 'cave')).toHaveLength(MAX_SEARCH_RESULTS);
});

test('finds what is inside buildings, after what is outside, and says where', () => {
  const plan = { src: 'interiors/cabin/ground.svg', width: 10, height: 10 };
  const stove = marker('stove', 'Lake stove', MarkerType.Stove);
  const cabin: Interior = {
    id: 'cabin',
    pixelsPerMetre: 50,
    floors: [{ id: 'ground', kind: FloorKind.Ground, plan, stairs: [], markers: [stove] }],
  };
  const building = { ...marker('north', 'North house', MarkerType.Building), interior: 'cabin' };
  const results = searchMarkers(
    [region('first', [building]), ...regions],
    new Map([[cabin.id, cabin]]),
    'lake',
  );
  expect(results.map((result) => result.marker.id)).toEqual(['lake', 'stove']);
  expect(results[1]?.inside).toEqual({ building, floorId: 'ground' });
});

test('shows every different name before repeating one', () => {
  const ammunition = Array.from({ length: MAX_SEARCH_RESULTS }, (_, i) =>
    marker(`ammunition-${i}`, 'Rifle Ammunition', MarkerType.Ammunition),
  );
  const rifle = marker('rifle', 'Hunting Rifle', MarkerType.Firearm);
  const results = searchMarkers([region('big', [...ammunition, rifle])], interiors, 'rifle');
  expect(results.slice(0, 3).map((result) => result.marker.name)).toEqual([
    'Rifle Ammunition',
    'Hunting Rifle',
    'Rifle Ammunition',
  ]);
});

test('puts the best match first', () => {
  const markers = [
    { ...marker('note', 'Old box', MarkerType.Container), description: 'Always holds: Bow.' },
    marker('elbow', 'Elbow pipe', MarkerType.Tool),
    marker('hunting-bow', 'Hunting bow', MarkerType.Archery),
    marker('bowl', 'Bowl', MarkerType.Tool),
    marker('bow', 'Bow', MarkerType.Archery),
  ];
  const results = searchMarkers([region('first', markers)], interiors, 'bow');
  expect(results.map((result) => result.marker.id)).toEqual([
    'bow',
    'bowl',
    'hunting-bow',
    'elbow',
    'note',
  ]);
});

test('finds things by the building they are in', () => {
  const plan = { src: 'interiors/farm/ground.svg', width: 10, height: 10 };
  const stove = marker('stove', 'Wood Stove', MarkerType.Stove);
  const farm: Interior = {
    id: 'farm',
    pixelsPerMetre: 50,
    floors: [{ id: 'ground', kind: FloorKind.Ground, plan, stairs: [], markers: [stove] }],
  };
  const building = { ...marker('farm', 'Farmhouse', MarkerType.Building), interior: 'farm' };
  const places = [region('first', [building])];
  const ids = (query: string) =>
    searchMarkers(places, new Map([[farm.id, farm]]), query).map((result) => result.marker.id);
  expect(ids('farmhouse stove')).toEqual(['stove']);
  expect(ids('farmhouse')).toEqual(['farm', 'stove']);
});

test('puts all matching names before matches in other texts', () => {
  const markers = [
    marker('hat', 'Hat', MarkerType.Clothing),
    marker('bed-1', 'Bed', MarkerType.Bed),
    marker('bed-2', 'Bed', MarkerType.Bed),
  ];
  // The type of the hat is "Clothing and bedding".
  const results = searchMarkers([region('first', markers)], interiors, 'bed');
  expect(results.map((result) => result.marker.id)).toEqual(['bed-1', 'bed-2', 'hat']);
});
