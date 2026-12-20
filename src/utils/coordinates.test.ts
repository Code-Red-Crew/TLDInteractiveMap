import { expect, test } from 'vitest';
import { fromLatLng, imageBounds, toLatLng } from './coordinates';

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

test('bounds cover the whole image', () => {
  expect(imageBounds(image)).toEqual([
    [0, 0],
    [1000, 2000],
  ]);
});
