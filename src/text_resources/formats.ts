import type { Locale } from '../enums/Locale';

// What is written by the same rules in every language.

export const bulletList = (items: readonly string[]) => items.map((item) => `• ${item}`).join('\n');

/** Percent, the lowest and the highest. */
export function percentRange(min: number, max: number): string {
  const short = (value: number) => (value > 0 && value < 1 ? '<1' : String(Math.round(value)));
  return short(min) === short(max) ? `${short(max)}%` : `${short(min)}–${short(max)}%`;
}

/** "4.5 MB", as the language writes it. */
export const megabytes = (locale: Locale, bytes: number) =>
  new Intl.NumberFormat(locale, {
    style: 'unit',
    unit: 'megabyte',
    maximumFractionDigits: 1,
  }).format(bytes / 1_000_000);

export const twoDigits = (value: number) => String(value).padStart(2, '0');
