import { expect, test } from 'vitest';
import { PLACE_NAME_SIZE } from '../constants/labels';
import { MAX_ZOOM, MIN_ZOOM } from '../constants/map';
import { placeNameSize, placesWithRoom } from './placeNames';

test('names grow with the zoom, between a smallest and a largest size', () => {
  expect(placeNameSize(MIN_ZOOM - 1)).toBe(PLACE_NAME_SIZE.min);
  expect(placeNameSize(MIN_ZOOM)).toBe(PLACE_NAME_SIZE.min);
  expect(placeNameSize(MIN_ZOOM + 1)).toBe(PLACE_NAME_SIZE.min + PLACE_NAME_SIZE.perZoom);
  expect(placeNameSize(MAX_ZOOM)).toBe(PLACE_NAME_SIZE.max);
});

const places = [
  { name: 'Camp Office', x: 1100, y: 1010 },
  { name: 'River (Southern Access)', x: 1000, y: 1000 },
  { name: 'Cave', x: 3000, y: 3000 },
];
const names = (zoom: number, rotation = 0) =>
  placesWithRoom(places, zoom, rotation).map(({ name }) => name);

test('of two names on one spot, the first one is written', () => {
  expect(names(MIN_ZOOM)).toEqual(['Camp Office', 'Cave']);
});

test('all names are written once there is room', () => {
  expect(names(MAX_ZOOM)).toHaveLength(places.length);
});

test('names above each other have room, also when the map is turned', () => {
  // About 25 screen pixels apart: more than the height of a name, less than its width.
  const row = [
    { name: 'Lookout', x: 1000, y: 1000 },
    { name: 'Lookout', x: 1100, y: 1000 },
  ];
  expect(placesWithRoom(row, -2, 0)).toHaveLength(1);
  expect(placesWithRoom(row, -2, 90)).toHaveLength(2);
});
