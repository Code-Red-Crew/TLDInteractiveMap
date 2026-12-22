import { expect, it } from 'vitest';
import { nextStartingWith } from './nextStartingWith';

const names = ['Pilgrim', 'Voyageur', 'Stalker', 'Pine'];

it.each([
  ['finds the next one', 'v', 0, 1],
  ['goes on to another with the same letter', 'p', 0, 3],
  ['goes around the end', 'P', 3, 0],
  ['stays when nothing matches', 'x', 2, 2],
])('%s', (_, letter, from, index) => {
  expect(nextStartingWith(names, letter, from)).toBe(index);
});
