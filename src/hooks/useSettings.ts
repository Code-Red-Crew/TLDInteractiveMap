import { SETTINGS_KEY } from '../constants/storage';
import { settingsSchema, type Settings } from '../data/settings';
import { createStoredValue } from './createStoredValue';

const stored = createStoredValue<Settings>(SETTINGS_KEY, settingsSchema, () =>
  settingsSchema.parse({}),
);

type Changes = Partial<Settings>;

export function changeSettings(changes: Changes | ((settings: Settings) => Changes)) {
  stored.update((settings) => ({
    ...settings,
    ...(typeof changes === 'function' ? changes(settings) : changes),
  }));
}

export function useSettings() {
  return { settings: stored.useValue(), changeSettings };
}

/** For code outside of components. */
export const savedSettings = stored.get;
