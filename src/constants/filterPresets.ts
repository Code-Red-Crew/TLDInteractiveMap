import { FilterPreset } from '../enums/FilterPreset';
import { MarkerGroup } from '../enums/MarkerGroup';
import { MarkerType } from '../enums/MarkerType';
import { typesInGroup } from '../utils/markers';

export const FILTER_PRESETS = Object.values(FilterPreset);

/** The types that each preset shows. */
export const PRESET_TYPES: Record<FilterPreset, readonly MarkerType[]> = {
  [FilterPreset.ShelterAndTravel]: [
    ...typesInGroup(MarkerGroup.Shelter),
    ...typesInGroup(MarkerGroup.Crafting),
    ...typesInGroup(MarkerGroup.Travel),
  ],
  [FilterPreset.Loot]: [...typesInGroup(MarkerGroup.Loot), ...typesInGroup(MarkerGroup.Items)],
  [FilterPreset.Hunting]: [
    ...typesInGroup(MarkerGroup.Wildlife),
    MarkerType.FishingSpot,
    MarkerType.FishingHut,
  ],
  [FilterPreset.Gathering]: typesInGroup(MarkerGroup.Resources),
};
