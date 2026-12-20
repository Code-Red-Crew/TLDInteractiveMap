import { expect, test } from 'vitest';
import { toggled } from './toggled';

test.each([
  ['adds a missing item', ['a'], ['b'], ['a', 'b']],
  ['removes a present item', ['a', 'b'], ['b'], ['a']],
  ['completes a partly selected group', ['a'], ['a', 'b'], ['a', 'b']],
  ['clears a fully selected group', ['a', 'b', 'c'], ['a', 'b'], ['c']],
])('%s', (_, set, items, expected) => {
  expect(toggled(new Set(set), items)).toEqual(new Set(expected));
});

test('does not change the original set', () => {
  const original = new Set(['a']);
  toggled(original, ['a']);
  expect(original).toEqual(new Set(['a']));
});
