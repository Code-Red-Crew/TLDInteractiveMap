import { expect, test } from 'vitest';
import { toggled } from './toggled';

test('adds a missing item and removes a present one', () => {
  expect(toggled(new Set(['a']), 'b')).toEqual(new Set(['a', 'b']));
  expect(toggled(new Set(['a', 'b']), 'b')).toEqual(new Set(['a']));
});

test('does not change the original set', () => {
  const original = new Set(['a']);
  toggled(original, 'a');
  expect(original).toEqual(new Set(['a']));
});
