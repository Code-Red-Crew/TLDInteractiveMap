import { IconSize } from '../enums/IconSize';
import { MarkerType } from '../enums/MarkerType';

/** Hidden until the legend shows them: furniture and rubble would bury the rest of a building's plan. */
export const HIDDEN_INDOORS: readonly MarkerType[] = [MarkerType.Breakdown];

/** Things lie closer together inside than on the map, so their icons are a size smaller. */
export const INDOOR_ICON_SIZE: Record<IconSize, IconSize> = {
  [IconSize.Small]: IconSize.Small,
  [IconSize.Medium]: IconSize.Small,
  [IconSize.Large]: IconSize.Medium,
};

/** Stairs in this part of the plan's width from a side are close to that side. */
export const STAIRS_SIDE_PART = 0.2;

/** Lengths that a scale bar can show, from short to long. */
export const SCALE_BAR_METRES = [0.5, 1, 2, 5, 10, 20, 50] as const;
export const MAX_SCALE_BAR_PIXELS = 120;

/** Stands for all levels of a cave where one of them can be chosen. No floor has this id. */
export const ALL_LEVELS = 'all';
