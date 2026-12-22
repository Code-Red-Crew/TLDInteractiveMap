import { expect, test } from 'vitest';
import { longestWord } from './longestWord';

test('counts the letters of the longest word', () => {
  expect(longestWord('Timberwolf Mountain')).toBe(10);
  expect(longestWord('Blackrock')).toBe(9);
  expect(longestWord('')).toBe(0);
});
