import { expect, test } from 'vitest';
import { MAX_SEARCH_RESULTS } from '../constants/search';
import type { Marker, Region } from '../data/schema';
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
const find = (query: string) => searchMarkers(regions, query).map((result) => result.marker.id);

test.each([
  ['names in every region, best match first', 'cabin', ['cabin-cave', 'old-cabin']],
  ['any letter case', 'LAKE', ['lake']],
  ['without accents or apostrophes', 'elans cafe', ['cafe']],
  ['types', 'fishing', ['lake']],
  ['words of the name and type in any order', 'cave hideout', ['cabin-cave']],
  ['nothing when a word is missing', 'cabin lake', []],
  ['nothing for an empty query', '  ', []],
])('finds %s', (_, query, ids) => {
  expect(find(query)).toEqual(ids);
});

test('says which region a marker is in', () => {
  expect(searchMarkers(regions, 'lake')[0]?.region.id).toBe('second');
});

test('limits the number of results', () => {
  const many = Array.from({ length: MAX_SEARCH_RESULTS + 5 }, (_, i) =>
    marker(`cave-${i}`, `Cave ${i}`, MarkerType.Cave),
  );
  expect(searchMarkers([region('big', many)], 'cave')).toHaveLength(MAX_SEARCH_RESULTS);
});
