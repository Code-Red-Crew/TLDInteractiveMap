import { LANGUAGE_ALIASES } from '../constants/locale';
import { Locale } from '../enums/Locale';

function parts(tag: string) {
  const { language, script, region } = new Intl.Locale(tag).maximize();
  return { language: LANGUAGE_ALIASES[language] ?? language, script, region };
}

/**
 * The language of the site that fits the browser best, by the player's list of languages: `uk-UA` gets `uk`. Of two
 * for one language, such as those of Brazil and Portugal, the one for the player's country.
 */
export function preferredLocale(
  tags: readonly string[],
  locales: readonly Locale[] = Object.values(Locale),
): Locale | undefined {
  for (const tag of tags) {
    const wanted = parts(tag);
    const same = locales.filter((locale) => {
      const { language, script } = parts(locale);
      return language === wanted.language && script === wanted.script;
    });
    const best = same.find((locale) => parts(locale).region === wanted.region) ?? same[0];
    if (best) return best;
  }
  return undefined;
}
