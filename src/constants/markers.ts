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

export const MARKER_RADIUS = 8;

export const MARKER_STYLE = { color: '#10161c', weight: 2, opacity: 1, fillOpacity: 1 };

/** Laid over `MARKER_STYLE` for markers the player has found. */
export const FOUND_STYLE = { opacity: 0.4, fillOpacity: 0.3 };
