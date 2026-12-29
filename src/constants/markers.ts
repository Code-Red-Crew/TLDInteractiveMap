import { IconSize } from '../enums/IconSize';
import { MarkerGroup } from '../enums/MarkerGroup';
import { MarkerType } from '../enums/MarkerType';

/** Groups and types are listed in the sidebar in the order of their enums. */
export const MARKER_GROUPS = Object.values(MarkerGroup);
export const MARKER_TYPES = Object.values(MarkerType);

/** What the text about a map counts: what players look for on a map, in this order. */
export const SUMMARY_TYPES: readonly MarkerType[] = [
  MarkerType.Building,
  MarkerType.Cave,
  MarkerType.Bunker,
  MarkerType.SupplyCache,
  MarkerType.Workbench,
  MarkerType.Forge,
  MarkerType.Firearm,
  MarkerType.RopeClimb,
  MarkerType.Wolf,
  MarkerType.Bear,
  MarkerType.Moose,
];

export const TYPE_GROUPS: Record<MarkerType, MarkerGroup> = {
  [MarkerType.Building]: MarkerGroup.Shelter,
  [MarkerType.Cave]: MarkerGroup.Shelter,
  [MarkerType.Vehicle]: MarkerGroup.Shelter,
  [MarkerType.FishingHut]: MarkerGroup.Shelter,
  [MarkerType.Bed]: MarkerGroup.Shelter,
  [MarkerType.Workbench]: MarkerGroup.Crafting,
  [MarkerType.Forge]: MarkerGroup.Crafting,
  [MarkerType.MillingMachine]: MarkerGroup.Crafting,
  [MarkerType.AmmunitionBench]: MarkerGroup.Crafting,
  [MarkerType.Container]: MarkerGroup.Loot,
  [MarkerType.Safe]: MarkerGroup.Loot,
  [MarkerType.HiddenCache]: MarkerGroup.Loot,
  [MarkerType.SupplyCache]: MarkerGroup.Loot,
  [MarkerType.Bunker]: MarkerGroup.Loot,
  [MarkerType.Corpse]: MarkerGroup.Loot,
  [MarkerType.Firearm]: MarkerGroup.Items,
  [MarkerType.Ammunition]: MarkerGroup.Items,
  [MarkerType.Archery]: MarkerGroup.Items,
  [MarkerType.Knife]: MarkerGroup.Items,
  [MarkerType.Hatchet]: MarkerGroup.Items,
  [MarkerType.Tool]: MarkerGroup.Items,
  [MarkerType.FireAndLight]: MarkerGroup.Items,
  [MarkerType.Food]: MarkerGroup.Items,
  [MarkerType.Medicine]: MarkerGroup.Items,
  [MarkerType.Clothing]: MarkerGroup.Items,
  [MarkerType.Supplies]: MarkerGroup.Items,
  [MarkerType.Campfire]: MarkerGroup.Shelter,
  [MarkerType.Stove]: MarkerGroup.Shelter,
  [MarkerType.SnowShelter]: MarkerGroup.Shelter,
  [MarkerType.RecoveryCamp]: MarkerGroup.Shelter,
  [MarkerType.Acorns]: MarkerGroup.Resources,
  [MarkerType.Breakdown]: MarkerGroup.Resources,
  [MarkerType.Stone]: MarkerGroup.Resources,
  [MarkerType.Salt]: MarkerGroup.Resources,
  [MarkerType.Cattail]: MarkerGroup.Resources,
  [MarkerType.Sapling]: MarkerGroup.Resources,
  [MarkerType.RoseHip]: MarkerGroup.Resources,
  [MarkerType.Reishi]: MarkerGroup.Resources,
  [MarkerType.OldMansBeard]: MarkerGroup.Resources,
  [MarkerType.Burdock]: MarkerGroup.Resources,
  [MarkerType.Plants]: MarkerGroup.Resources,
  [MarkerType.Stick]: MarkerGroup.Resources,
  [MarkerType.Branch]: MarkerGroup.Resources,
  [MarkerType.Limb]: MarkerGroup.Resources,
  [MarkerType.Wood]: MarkerGroup.Resources,
  [MarkerType.Coal]: MarkerGroup.Resources,
  [MarkerType.FishingSpot]: MarkerGroup.Resources,
  [MarkerType.Beachcombing]: MarkerGroup.Resources,
  [MarkerType.Water]: MarkerGroup.Resources,
  [MarkerType.Deer]: MarkerGroup.Wildlife,
  [MarkerType.Rabbit]: MarkerGroup.Wildlife,
  [MarkerType.Ptarmigan]: MarkerGroup.Wildlife,
  [MarkerType.Wolf]: MarkerGroup.Wildlife,
  [MarkerType.Timberwolf]: MarkerGroup.Wildlife,
  [MarkerType.Bear]: MarkerGroup.Wildlife,
  [MarkerType.Moose]: MarkerGroup.Wildlife,
  [MarkerType.Cougar]: MarkerGroup.Wildlife,
  [MarkerType.Carcass]: MarkerGroup.Wildlife,
  [MarkerType.PlayerSpawn]: MarkerGroup.Travel,
  [MarkerType.RegionTransition]: MarkerGroup.Travel,
  [MarkerType.RopeClimb]: MarkerGroup.Travel,
  [MarkerType.CliffClimb]: MarkerGroup.Travel,
  [MarkerType.WeakIce]: MarkerGroup.Travel,
  [MarkerType.Door]: MarkerGroup.Travel,
  [MarkerType.Landmark]: MarkerGroup.Discovery,
  [MarkerType.Cairn]: MarkerGroup.Discovery,
  [MarkerType.Collectible]: MarkerGroup.Discovery,
  [MarkerType.Machine]: MarkerGroup.Discovery,
  [MarkerType.Transmitter]: MarkerGroup.Discovery,
  [MarkerType.Trader]: MarkerGroup.Discovery,
};

/** Dark inks, so the light icon on top stays readable. Each group also has its own icons. */
export const GROUP_COLORS: Record<MarkerGroup, string> = {
  [MarkerGroup.Shelter]: '#7b3f2b',
  [MarkerGroup.Crafting]: '#4a5578',
  [MarkerGroup.Loot]: '#9c6b1c',
  [MarkerGroup.Items]: '#6b4f2a',
  [MarkerGroup.Resources]: '#3d6647',
  [MarkerGroup.Wildlife]: '#8a2e3b',
  [MarkerGroup.Travel]: '#2c6a7e',
  [MarkerGroup.Discovery]: '#2b2722',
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
/** Badge of containers that are empty in the player's save. */
export const EMPTY_COLOR = '#8a8479';
/** Of the other markers while some are highlighted. */
export const FADED_OPACITY = 0.2;

/** Legend key of markers that may not be there: the muted ink of the cards. */
export const RANDOM_KEY_COLOR = '#5a5247';
/** Legend key of what only an expansion has: more land. */
export const EXPANSION_KEY_ICON = 'M3 19 9 8l4 7 2-3 6 7ZM18 3v6M15 6h6';
export const EXPANSION_KEY_COLOR = '#5a5247';

/**
 * The bottom of a rope climb grows with the zoom: on the whole map two full badges would hide too much. It has
 * the `far` size up to one zoom level, the `near` size from another, and glides from one to the other between.
 * `length` is the least distance between top and bottom, in icon widths; `bottom` is the size of the bottom's
 * badge as a part of the top's.
 */
export const CLIMB_FAR = { zoom: -2.25, length: 0.85, bottom: 0.5 };
export const CLIMB_NEAR = { zoom: 0, length: 1.05, bottom: 0.7 };
/** Ends of a climb closer than this many image pixels lie on one spot and give no direction. */
export const CLIMB_MIN_DIRECTION_PIXELS = 0.5;
