import { EXPANSION_SETTINGS } from '../constants/expansions';
import type { Settings } from '../data/settings';
import { Expansion } from '../enums/Expansion';

export type OwnedExpansions = ReadonlySet<Expansion>;

/** The expansions that the player did not switch off. */
export const ownedExpansions = (
  settings: Pick<Settings, (typeof EXPANSION_SETTINGS)[Expansion]>,
): OwnedExpansions =>
  new Set(Object.values(Expansion).filter((one) => settings[EXPANSION_SETTINGS[one]]));
