import { expect, test } from 'vitest';
import { fromLatLng, imageBounds, isInside, panBounds, toLatLng } from './coordinates';

const image = { width: 2000, height: 1000 };

test('top-left pixel maps to the top-left of the bounds', () => {
  expect(toLatLng({ x: 0, y: 0 }, image)).toEqual([1000, 0]);
});

test('bottom-right pixel maps to the bottom-right of the bounds', () => {
  expect(toLatLng({ x: 2000, y: 1000 }, image)).toEqual([0, 2000]);
});

test('fromLatLng reverses toLatLng and rounds to whole pixels', () => {
  const [lat, lng] = toLatLng({ x: 320.4, y: 749.6 }, image);
  expect(fromLatLng({ lat, lng }, image)).toEqual({ x: 320, y: 750 });
});

test.each([
  [{ x: 0, y: 0 }, true],
  [{ x: 2000, y: 1000 }, true],
  [{ x: -1, y: 5 }, false],
  [{ x: 5, y: 1001 }, false],
])('%o is inside: %s', (point, inside) => {
  expect(isInside(point, image)).toBe(inside);
});

test('bounds cover the whole image', () => {
  expect(imageBounds(image)).toEqual([
    [0, 0],
    [1000, 2000],
  ]);
});

test('the view can go past the map by half its size, or by the room it is given', () => {
  const map = { width: 4000, height: 2000 };
  expect(panBounds(map)).toEqual([
    [-1000, -2000],
    [3000, 6000],
  ]);
  expect(panBounds(map, 5600)).toEqual([
    [-5600, -5600],
    [7600, 9600],
  ]);
});
