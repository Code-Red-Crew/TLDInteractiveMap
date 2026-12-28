import { expect, test } from 'vitest';
import type { Room } from '../data/roomsSchema';
import { findLeaning } from './leaningWalls';

type Wall = Room['low'][number];

const knee: Wall = [0, 0, 500, 0, 6];
const top: Wall = [0, 40, 500, 40, 6];

test('a high wall in the air beside a low one leans towards it', () => {
  const { leaning, knees, upright } = findLeaning({ low: [knee], high: [top] }, 50);
  expect(leaning).toEqual([{ top, out: -40 }]);
  expect([...knees]).toEqual([knee]);
  expect(upright).toEqual([]);
});

test('knows on which side the low one is, whichever way the lines go', () => {
  const turned: Wall = [500, 40, 0, 40, 6];
  expect(findLeaning({ low: [knee], high: [turned] }, 50).leaning).toEqual([
    { top: turned, out: 40 },
  ]);
});

test.each<[string, Wall[], Wall[]]>([
  ['stands on a low one', [knee, top], [top]],
  ['is beside a wall that goes on upwards', [knee], [knee, top]],
  ['is too far away', [knee], [[0, 90, 500, 90, 6]]],
  ['is across', [knee], [[250, 10, 250, 500, 6]]],
  ['is a short piece', [knee], [[0, 40, 30, 40, 6]]],
])('a wall that %s does not lean', (_, low, high) => {
  const { leaning, upright } = findLeaning({ low, high }, 50);
  expect(leaning).toEqual([]);
  expect(upright).toEqual(high);
});
