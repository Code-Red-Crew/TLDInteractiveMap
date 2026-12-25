import { expect, test } from 'vitest';
import { Locale } from '../enums/Locale';
import { createTexts, type Words } from './createTexts';
import { en } from './en';
import ukrainian from './words/uk.json';

const files = import.meta.glob<Words>('./words/*.json', { eager: true, import: 'default' });
const languages = Object.values(Locale)
  .filter((locale) => locale !== Locale.English)
  .map((locale) => [locale, files[`./words/${locale}.json`]] as const);

/** Every text by its place in the file, such as `runs.save`, with the names of the values that it takes. */
function valuesByPlace(words: object, path = ''): [string, string[]][] {
  return Object.entries(words).flatMap(([key, value]): [string, string[]][] => {
    const place = `${path}${key}`;
    // Languages have different plural forms.
    if (path === 'counted.') return [[place, []]];
    if (typeof value === 'object') return valuesByPlace(value, `${place}.`);
    return [[place, [...new Set(String(value).match(/\{\w+\}/g))].sort()]];
  });
}

/** Names of all texts, also of those that take values. */
const placesOf = (texts: object, path = ''): string[] =>
  Object.entries(texts).flatMap(([key, value]) =>
    typeof value === 'object' ? placesOf(value, `${path}${key}.`) : [`${path}${key}`],
  );

test.each(languages)('%s has every text, with the same values', (_, words) => {
  expect(valuesByPlace(words ?? {})).toEqual(valuesByPlace(ukrainian));
});

test.each(languages)('%s has the plural forms that its numbers need', (locale, words) => {
  const rules = new Intl.PluralRules(locale);
  const needed = new Set([1, 2, 3, 5, 11, 21, 22, 100].map((count) => rules.select(count)));
  for (const forms of Object.values(words?.counted ?? {})) {
    const missing = [...needed].filter((form) => form !== 'many' && !(form in forms));
    expect(missing).toEqual([]);
    for (const form of Object.values(forms)) expect(form).toContain('{count}');
  }
});

test.each(languages)('%s gives the site all that English does', (locale, words) => {
  if (!words) throw new Error(`There are no words for ${locale}`);
  expect(placesOf(createTexts(locale, words))).toEqual(expect.arrayContaining(placesOf(en)));
});
