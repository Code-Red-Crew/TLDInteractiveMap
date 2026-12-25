import { Locale } from '../enums/Locale';

/** What each language is called by those who speak it: the same whatever language the site is in. */
export const languageNames: Record<Locale, string> = {
  [Locale.English]: 'English',
  [Locale.Ukrainian]: 'Українська',
  [Locale.German]: 'Deutsch',
  [Locale.French]: 'Français',
  [Locale.Italian]: 'Italiano',
  [Locale.Spanish]: 'Español',
  [Locale.Polish]: 'Polski',
  [Locale.Russian]: 'Русский',
  [Locale.Turkish]: 'Türkçe',
  [Locale.BrazilianPortuguese]: 'Português (Brasil)',
  [Locale.EuropeanPortuguese]: 'Português (Portugal)',
  [Locale.Dutch]: 'Nederlands',
  [Locale.Swedish]: 'Svenska',
  [Locale.Norwegian]: 'Norsk bokmål',
  [Locale.Finnish]: 'Suomi',
  [Locale.Japanese]: '日本語',
  [Locale.Korean]: '한국어',
  [Locale.SimplifiedChinese]: '简体中文',
  [Locale.TraditionalChinese]: '繁體中文',
};
