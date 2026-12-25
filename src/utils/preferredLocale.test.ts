import { expect, test } from 'vitest';
import { Locale } from '../enums/Locale';
import { preferredLocale } from './preferredLocale';

test('takes the first language of the player that the site has', () => {
  expect(preferredLocale(['uk-UA', 'en'])).toBe(Locale.Ukrainian);
  expect(preferredLocale(['eo', 'uk'])).toBe(Locale.Ukrainian);
  expect(preferredLocale(['en-GB', 'uk'])).toBe(Locale.English);
});

test.each([
  ['pt', Locale.BrazilianPortuguese],
  ['pt-PT', Locale.EuropeanPortuguese],
  ['pt-AO', Locale.BrazilianPortuguese],
  ['es-MX', Locale.Spanish],
  ['no', Locale.Norwegian],
  ['nn-NO', Locale.Norwegian],
  ['zh-CN', Locale.SimplifiedChinese],
  ['zh-TW', Locale.TraditionalChinese],
  ['zh-Hant-HK', Locale.TraditionalChinese],
])('takes the one that fits %s best', (tag, locale) => {
  expect(preferredLocale([tag, 'en'])).toBe(locale);
});

test('gives nothing when the site has none of them', () => {
  expect(preferredLocale(['eo'])).toBeUndefined();
  expect(preferredLocale([])).toBeUndefined();
});
