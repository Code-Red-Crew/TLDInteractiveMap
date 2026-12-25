import { expect, test } from 'vitest';
import { Locale } from '../enums/Locale';
import { preferredLocale } from './preferredLocale';

test('takes the first language of the player that the site has', () => {
  expect(preferredLocale(['uk-UA', 'en'])).toBe(Locale.Ukrainian);
  expect(preferredLocale(['eo', 'uk'])).toBe(Locale.Ukrainian);
  expect(preferredLocale(['en-GB', 'uk'])).toBe(Locale.English);
});

test('gives nothing when the site has none of them', () => {
  expect(preferredLocale(['eo'])).toBeUndefined();
  expect(preferredLocale([])).toBeUndefined();
});
