import { DEFAULT_LOCALE } from '../constants/locale';
import { Locale } from '../enums/Locale';
import { createTexts, type Words } from './createTexts';
import { en } from './en';

/** English defines the shape. The other languages are made from their words, by `createTexts`. */
export type TextResources = typeof en;

// Each is a file of its own, so players only download the language that they use.
const wordFiles = import.meta.glob<Words>('./words/*.json', { import: 'default' });
/** What the places and things on the maps are called, by their English name. */
const nameFiles = import.meta.glob<Record<string, string>>('../data/names/*.json', {
  import: 'default',
});

function load<T>(files: Record<string, () => Promise<T>>, path: string): Promise<T> {
  const file = files[path];
  if (!file) throw new Error(`There is no file ${path}`);
  return file();
}

export let text: TextResources = en;
export let locale: Locale = DEFAULT_LOCALE;
let names: ReadonlyMap<string, string> = new Map();

/** The name of a place or thing in the player's language, or in English when there is none. */
export const nameOf = (englishName: string) => names.get(englishName) ?? englishName;

/** Must be done before the rest of the site is imported, which reads `text` right away. */
export async function loadLocale(wanted: Locale): Promise<void> {
  if (wanted === Locale.English) return;
  const [words, translated] = await Promise.all([
    load(wordFiles, `./words/${wanted}.json`),
    load(nameFiles, `../data/names/${wanted}.json`),
  ]);
  text = createTexts(wanted, words);
  names = new Map(Object.entries(translated));
  locale = wanted;
}
