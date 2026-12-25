import { DEFAULT_LOCALE } from '../constants/locale';
import { Locale } from '../enums/Locale';
import { en } from './en';

/** English defines the shape; the compiler reports any key another language is missing. */
export type TextResources = typeof en;

interface Language {
  text: TextResources;
  /** What the places and things on the maps are called, by their English name. */
  names: Readonly<Record<string, string>>;
}

/** Each is a file of its own, so players only download the language that they use. */
const languages: Record<Exclude<Locale, Locale.English>, () => Promise<Language>> = {
  [Locale.Ukrainian]: async () => {
    const [{ uk }, names] = await Promise.all([import('./uk'), import('../data/names/uk.json')]);
    return { text: uk, names: names.default };
  },
};

export let text: TextResources = en;
export let locale: Locale = DEFAULT_LOCALE;
let names: ReadonlyMap<string, string> = new Map();

/** The name of a place or thing in the player's language, or in English when there is none. */
export const nameOf = (englishName: string) => names.get(englishName) ?? englishName;

/** Must be done before the rest of the site is imported, which reads `text` right away. */
export async function loadLocale(wanted: Locale): Promise<void> {
  if (wanted === Locale.English) return;
  const language = await languages[wanted]();
  text = language.text;
  names = new Map(Object.entries(language.names));
  locale = wanted;
}
