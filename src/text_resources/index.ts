import { DEFAULT_LOCALE } from '../constants/locale';
import { Locale } from '../enums/Locale';
import { en } from './en';

/** English defines the shape; the compiler reports any key another language is missing. */
type TextResources = typeof en;

const resources: Record<Locale, TextResources> = {
  [Locale.English]: en,
};

export const text = resources[DEFAULT_LOCALE];
