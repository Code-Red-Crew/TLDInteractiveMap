import type { Locale } from '../enums/Locale';

/** The forms that a language has: English only needs `one` and `other`. */
export type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };

/** Picks the form of a word that fits a number: `plural(2, { one: 'exit', other: 'exits' })` is "exits". */
export function pluralFor(locale: Locale) {
  const rules = new Intl.PluralRules(locale);
  return (count: number, forms: PluralForms) => forms[rules.select(count)] ?? forms.other;
}
