import { expect, test } from 'vitest';
import { fillText } from './fillText';

test('puts the values where their names are', () => {
  expect(fillText('{found} of {total}, {found}', { found: 1, total: 2 })).toBe('1 of 2, 1');
});

test('does not read a value as a text with names', () => {
  expect(fillText('Open: {name}', { name: '{name} $1' })).toBe('Open: {name} $1');
});

test('says when a value is missing', () => {
  expect(() => fillText('Open: {name}')).toThrow('{name}');
});
