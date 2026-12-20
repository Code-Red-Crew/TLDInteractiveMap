import { IconSize } from '../enums/IconSize';
import { MarkerGroup } from '../enums/MarkerGroup';
import { MarkerType } from '../enums/MarkerType';

/** Groups and types are listed in the sidebar in the order of their enums. */
export const MARKER_GROUPS = Object.values(MarkerGroup);
export const MARKER_TYPES = Object.values(MarkerType);

export const TYPE_GROUPS: Record<MarkerType, MarkerGroup> = {
  [MarkerType.Building]: MarkerGroup.Shelter,
  [MarkerType.Cave]: MarkerGroup.Shelter,
  [MarkerType.Vehicle]: MarkerGroup.Shelter,
  [MarkerType.FishingHut]: MarkerGroup.Shelter,
  [MarkerType.Workbench]: MarkerGroup.Crafting,
  [MarkerType.Forge]: MarkerGroup.Crafting,
  [MarkerType.MillingMachine]: MarkerGroup.Crafting,
  [MarkerType.AmmunitionBench]: MarkerGroup.Crafting,
  [MarkerType.Container]: MarkerGroup.Loot,
  [MarkerType.Safe]: MarkerGroup.Loot,
  [MarkerType.HiddenCache]: MarkerGroup.Loot,
  [MarkerType.Bunker]: MarkerGroup.Loot,
  [MarkerType.Plants]: MarkerGroup.Resources,
  [MarkerType.Wood]: MarkerGroup.Resources,
  [MarkerType.Coal]: MarkerGroup.Resources,
  [MarkerType.FishingSpot]: MarkerGroup.Resources,
  [MarkerType.Deer]: MarkerGroup.Wildlife,
  [MarkerType.Rabbit]: MarkerGroup.Wildlife,
  [MarkerType.Wolf]: MarkerGroup.Wildlife,
  [MarkerType.Timberwolf]: MarkerGroup.Wildlife,
  [MarkerType.Bear]: MarkerGroup.Wildlife,
  [MarkerType.Moose]: MarkerGroup.Wildlife,
  [MarkerType.RegionTransition]: MarkerGroup.Travel,
  [MarkerType.RopeClimb]: MarkerGroup.Travel,
  [MarkerType.Landmark]: MarkerGroup.Discovery,
  [MarkerType.Collectible]: MarkerGroup.Discovery,
  [MarkerType.Transmitter]: MarkerGroup.Discovery,
};

export const GROUP_COLORS: Record<MarkerGroup, string> = {
  [MarkerGroup.Shelter]: '#f2b84b',
  [MarkerGroup.Crafting]: '#e58a3c',
  [MarkerGroup.Loot]: '#b58be0',
  [MarkerGroup.Resources]: '#6fc28b',
  [MarkerGroup.Wildlife]: '#e0605c',
  [MarkerGroup.Travel]: '#6ea8e0',
  [MarkerGroup.Discovery]: '#f08fc0',
};

export const ICON_SIZES = Object.values(IconSize);

/** Width and height of a marker on the map, in pixels. */
export const ICON_PIXELS: Record<IconSize, number> = {
  [IconSize.Small]: 20,
  [IconSize.Medium]: 28,
  [IconSize.Large]: 38,
};

/** Markers the player has found are drawn faded. */
export const FOUND_OPACITY = 0.4;
