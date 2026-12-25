import type { Settings } from '../data/settings';
import { Expansion } from '../enums/Expansion';

/** The setting that says whether the player has the expansion. */
export const EXPANSION_SETTINGS = {
  [Expansion.FarTerritory]: 'showExpansion',
  [Expansion.IronRoad]: 'showIronRoad',
} as const satisfies Record<Expansion, keyof Settings>;

/** The expansion whose special items take the place of plain ones: `expansionName` of a marker. */
export const SPECIAL_ITEMS_EXPANSION = Expansion.FarTerritory;
