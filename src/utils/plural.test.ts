import { expect, test } from 'vitest';
import { Locale } from '../enums/Locale';
import { pluralFor } from './plural';

test.each([
  [1, 'вихід'],
  [2, 'виходи'],
  [5, 'виходів'],
  [11, 'виходів'],
  [21, 'вихід'],
  [22, 'виходи'],
])('picks the Ukrainian form for %i', (count, form) => {
  const forms = { one: 'вихід', few: 'виходи', many: 'виходів', other: 'виходу' };
  expect(pluralFor(Locale.Ukrainian)(count, forms)).toBe(form);
});

test('falls back to the form for other numbers', () => {
  expect(pluralFor(Locale.English)(1, { other: 'sheep' })).toBe('sheep');
});
