import { expect, test } from 'vitest';
import { MAX_ROUTE_POINTS } from '../constants/routes';
import { cutLine, middlePoints, withoutPoint, withPointAdded, withPointMoved } from './linePoints';

const [a, b, c] = [
  { x: 0, y: 0 },
  { x: 10, y: 0 },
  { x: 10, y: 21 },
] as const;

test('points of a line are moved, added and removed', () => {
  expect(withPointMoved([a, b], 1, c)).toEqual([a, c]);
  expect(withPointAdded([a, b], 1, c)).toEqual([a, c, b]);
  expect(withPointAdded([a, b], 2, c)).toEqual([a, b, c]);
  expect(withoutPoint([a, b], 0)).toEqual([b]);
});

test('a full line takes no more points', () => {
  const full = Array.from({ length: MAX_ROUTE_POINTS }, () => a);
  expect(withPointAdded(full, 1, b)).toHaveLength(MAX_ROUTE_POINTS);
});

test('a line is cut at a point, or a piece is cut out of it', () => {
  const d = { x: 0, y: 21 };
  const line = [a, b, c, d];
  expect(cutLine(line, { index: 1, isBetween: false })).toEqual([
    [a, b],
    [b, c, d],
  ]);
  expect(cutLine(line, { index: 2, isBetween: true })).toEqual([
    [a, b],
    [c, d],
  ]);
  // The first piece leaves one part, and the only piece none.
  expect(cutLine(line, { index: 1, isBetween: true })).toEqual([[b, c, d]]);
  expect(cutLine([a, b], { index: 1, isBetween: true })).toEqual([]);
});

test('middles lie between two points', () => {
  expect(middlePoints([a, b, c])).toEqual([
    { x: 5, y: 0 },
    { x: 10, y: 11 },
  ]);
  expect(middlePoints([a])).toEqual([]);
});
