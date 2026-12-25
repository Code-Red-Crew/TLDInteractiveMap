import { Locale } from '../enums/Locale';

export const DEFAULT_LOCALE = Locale.English;

/** Other tags for languages of the site: browsers can call Norwegian just that, or ask for the other written form. */
export const LANGUAGE_ALIASES: Readonly<Record<string, string>> = { no: 'nb', nn: 'nb' };
