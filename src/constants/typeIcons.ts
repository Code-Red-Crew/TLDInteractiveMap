import { MarkerType } from '../enums/MarkerType';

/**
 * Icon of each marker type, as an SVG path on a 24 by 24 grid that is drawn as a line.
 * All drawn for this project. Do not replace them with artwork from the game.
 */
export const TYPE_ICONS: Record<MarkerType, string> = {
  [MarkerType.Building]: 'M4 11l8-7 8 7M6 10v10h12V10M10 20v-6h4v6',
  [MarkerType.Cave]: 'M3 20L8 8l4-4 6 6 3 10ZM9 20v-3a3 3 0 0 1 6 0v3',
  [MarkerType.Vehicle]:
    'M5 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0M15 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0M5 17H3v-4l3-1 2-5h7l3 5 3 1v4h-2M9 17h6M6 12h12',
  [MarkerType.FishingHut]: 'M4 10l8-7 8 7M7 8v8h10V8M3 20q2.25-2 4.5 0t4.5 0 4.5 0 4.5 0',
  [MarkerType.Bed]:
    'M3 6v14M21 13v7M3 17h18M3 13h18M5 13v-1.5A1.5 1.5 0 0 1 6.5 10h3a1.5 1.5 0 0 1 1.5 1.5V13',
  [MarkerType.SnowShelter]: 'M3 20v-3a9 9 0 0 1 18 0v3ZM9 20v-3a3 3 0 0 1 6 0v3M12 8v2.5',
  [MarkerType.RecoveryCamp]: 'M3 20L12 5l9 15ZM12 11v5M9.5 13.5h5',
  [MarkerType.Workbench]: 'M14 3l7 7-3 3-7-7ZM13 9L4 18l2.5 2.5 9-9',
  [MarkerType.Forge]:
    'M8 6h13v3c-4 0-6 1.5-6 4H9c0-2-1-3-3-3.5S3 8 3 6h5M12 13v4M7 20c0-2 2-3 5-3s5 1 5 3Z',
  [MarkerType.MillingMachine]:
    'M12 5.5a6.5 6.5 0 1 0 .01 0M12 10a2 2 0 1 0 .01 0M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1',
  [MarkerType.AmmunitionBench]:
    'M5 20V10q0-4 2.5-6Q10 6 10 10v10ZM5 16h5M14 20V10q0-4 2.5-6Q19 6 19 10v10ZM14 16h5',
  [MarkerType.Container]: 'M5 9v11h14V9M3 4h18v5H3ZM10 13h4',
  [MarkerType.Safe]:
    'M4 4h16v15H4ZM7 19v2M17 19v2M12 8.5a3 3 0 1 0 .01 0M12 8.5V7M12 16v-1.5M9 11.5H7.5M16.5 11.5H15',
  [MarkerType.HiddenCache]: 'M16 3l5 5M18.5 5.5L11 13M8 10l6 6-2 2c-2 2.5-6 3-8 2-1-2-.5-6 2-8Z',
  [MarkerType.SupplyCache]:
    'M7 9a5 2.5 0 1 1 10 0v8a5 2.5 0 0 1-10 0ZM7 9a5 2.5 0 0 0 10 0M7 13a5 2.5 0 0 0 10 0M2 20h3M19 20h3',
  [MarkerType.Bunker]:
    'M12 3.5a8.5 8.5 0 1 0 .01 0M12 9.5a2.5 2.5 0 1 0 .01 0M12 9.5v-6M14.2 13.3l5.2 3M9.8 13.3l-5.2 3',
  [MarkerType.Corpse]: 'M5 10.5a2.5 2.5 0 1 0 .01 0M8 13h7l6-1M15 13l5 3M10 13l3 3M2 19h20',
  [MarkerType.Firearm]: 'M2 12h15l3-2h2v3h-5l-4 2-1 3H9l1-3H2Z',
  [MarkerType.Ammunition]:
    'M4 10h16v10H4ZM7 10V7q0-3 1.5-4Q10 4 10 7v3M14 10V7q0-3 1.5-4Q17 4 17 7v3',
  [MarkerType.Archery]: 'M6 3c8 3 8 15 0 18M6 3v18M3 12h17M17 9l3 3-3 3',
  [MarkerType.Knife]: 'M4 20l5-5M9 15L20 4c0 6-3 10-8 13Z',
  [MarkerType.Hatchet]: 'M5 21L14 8M10 6c3-4 9-4 11 2-3 0-5 2-6 5-2-3-3-5-5-7Z',
  [MarkerType.Tool]:
    'M14.5 3.5a5 5 0 0 0-5 6.5L3 16.5 7.5 21l6.5-6.5a5 5 0 0 0 6.5-5l-3 3-3-1-1-3Z',
  [MarkerType.FireAndLight]:
    'M12 21c-4 0-6-3-6-6 0-4 4-6 4-11 3 2 7 6 7 11 0 3-2 6-5 6ZM12 21c-2 0-3-1.5-3-3 0-2 3-3 3-5 1.5 1.5 3 3 3 5 0 1.5-1 3-3 3Z',
  [MarkerType.Food]: 'M6 6h12v14H6ZM6 6c0-1.5 12-1.5 12 0M6 10h12M6 16h12',
  [MarkerType.Medicine]: 'M4 4h16v16H4ZM12 8v8M8 12h8',
  [MarkerType.Clothing]: 'M8 4L3 8l3 3 2-2v11h8V9l2 2 3-3-5-4c-1 2-7 2-8 0Z',
  [MarkerType.Supplies]: 'M4 8l8-4 8 4v9l-8 4-8-4ZM4 8l8 4 8-4M12 12v9',
  [MarkerType.Campfire]:
    'M4 20l16-4M4 16l16 4M12 15c-3 0-4-2-4-4 0-3 4-4 4-8 2 2 4 5 4 8 0 2-1 4-4 4Z',
  [MarkerType.Stove]: 'M5 8h14v11H5ZM7 19v2M17 19v2M9 12h6v4H9ZM15 8V3',
  [MarkerType.Acorns]: 'M6 10c0-3 3-5 6-5s6 2 6 5ZM7 10c0 6 2 10 5 10s5-4 5-10M12 5V3',
  [MarkerType.Breakdown]: 'M4 6h16v14H4ZM4 11h16M10 6l3 5-2 4 3 5',
  [MarkerType.Stone]: 'M4 16c0-5 4-9 9-9 4 0 7 3 7 7 0 3-2 5-5 5H7c-2 0-3-1-3-3Z',
  [MarkerType.Salt]: 'M3 19l4-9 4 4 3-9 7 14ZM7 10v9M14 5l1 14',
  [MarkerType.Cattail]: 'M12 21v-8M12 6V3M10 6h4v7h-4ZM12 21c-1-5-4-7-7-8M12 19c1-3 3-5 6-6',
  [MarkerType.Sapling]: 'M12 21V4M12 15l-5-4M12 11l5-4M7 11V8M17 7V4M9 21h6',
  [MarkerType.RoseHip]:
    'M12 9c-3.5 0-5 3-5 6s2 5 5 5 5-2 5-5-1.5-6-5-6ZM12 9V6M12 6L9 3.5M12 6l3-2.5M12 6V3',
  [MarkerType.Reishi]:
    'M4 21V3M4 7c6 0 15 1 16 4-1 2-9 2-16 1M4 14c4 0 10 .5 11 2.5-1 1.5-6 1.5-11 1',
  [MarkerType.OldMansBeard]:
    'M3 5h18M7 5c-1 3 1 5 0 8s1 4 0 7M12 5c1 3-1 5 0 8s-1 3 0 5M17 5c-1 3 1 4 0 7',
  [MarkerType.Burdock]:
    'M10.5 12h3L12.5 21h-1ZM12 12C8 12 4 9 4 5c4 0 8 3 8 7ZM12 12c4 0 8-3 8-7-4 0-8 3-8 7Z',
  [MarkerType.Plants]: 'M12 21v-9M12 15c0-4-3-6-8-6 0 4 3 6 8 6ZM12 12c0-4 3-7 8-7 0 4-3 7-8 7Z',
  [MarkerType.Stick]: 'M4 20l6-7 4-2 6-7M14 11l4 1',
  [MarkerType.Branch]: 'M3 20l8-8 10-3M11 12l3-9M8 15l11 3M12.5 7.5L17 4',
  [MarkerType.Limb]: 'M4 13a2 3 0 1 0 .01 0M4 13l10-2 5-7M4 19l12-3 6-4M9 12L7 5',
  [MarkerType.Wood]: 'M6 8a3 4 0 1 0 .01 0M6 8h12a3 4 0 0 1 0 8H6M6 12h.01M12 12h4',
  [MarkerType.Coal]: 'M4 15l3-8 6-3 6 4 1 8-6 4H8ZM7 7l4 5 8-4M11 12l-1 8',
  [MarkerType.FishingSpot]: 'M2.5 12c4-6.5 10-6.5 14 0-4 6.5-10 6.5-14 0ZM16.5 12l5-4v8ZM7 11h.01',
  [MarkerType.Beachcombing]:
    'M3 20q2.25-2 4.5 0t4.5 0 4.5 0 4.5 0M12 16L4 9q1.5-4.5 8-5 6.5.5 8 5ZM12 16V4M12 16L8 5M12 16l4-11',
  [MarkerType.Water]: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11ZM9 14.5a3 3 0 0 0 3 3',
  [MarkerType.Deer]:
    'M12 21c-2 0-3-3-3-6 0-2 1-3 3-3s3 1 3 3c0 3-1 6-3 6ZM10 12C8 10 6 9 6 3M7 7.5L3 6M14 12c2-2 4-3 4-9M17 7.5L21 6',
  [MarkerType.Rabbit]:
    'M9 12C7 8 7 3 8.5 3S11 8 11 11M15 12c2-4 2-9 .5-9S13 8 13 11M12 11c-4 0-6 2-6 5s2 5 6 5 6-2 6-5-2-5-6-5ZM10 15h.01M14 15h.01',
  [MarkerType.Ptarmigan]:
    'M4 8l3-2a3.5 3.5 0 0 1 6 1c1 3 4 3 8 4-1 5-5 7-9 7-5 0-7-4-6-8ZM8.5 7.5h.01M11 18v3M14 17.5V21M11 12c2 2 4 2 6 1',
  [MarkerType.Wolf]: 'M4 3l4 5h8l4-5v10l-5 4-3 4-3-4-5-4ZM9 12h.01M15 12h.01',
  [MarkerType.Timberwolf]: 'M4 21c0-6 2-9 6-12V4l3 3 7-4-3 6-4 2c0 4 2 6 2 10Z',
  [MarkerType.Bear]:
    'M6 9a3 3 0 1 1 4-4M18 9a3 3 0 1 0-4-4M12 5c-5 0-7 3-7 8s3 8 7 8 7-3 7-8-2-8-7-8ZM9 11.5h.01M15 11.5h.01M10 15.5h4l-2 2Z',
  [MarkerType.Cougar]:
    'M5 9V4l4 2h6l4-2v5c1 6-2 11-7 11S4 15 5 9ZM9 11h.01M15 11h.01M10.5 14h3L12 15.5ZM12 15.5V17M3 14l4 .5M21 14l-4 .5',
  [MarkerType.Moose]:
    'M9 14c0-2 1-3 3-3s3 1 3 3v5c0 3-6 3-6 0ZM10 12C6 13 2 10 2 4l3 3 1-4 2 5 2 3M14 12c4 1 8-2 8-8l-3 3-1-4-2 5-2 3',
  [MarkerType.Carcass]:
    'M3 12h18M7 12c0-4 1-6 2-7M7 12c0 4 1 6 2 7M11 12c0-4 .5-6 1-7M11 12c0 4 .5 6 1 7M15 12c0-3 0-5 .5-6M15 12c0 3 0 5 .5 6',
  [MarkerType.PlayerSpawn]:
    'M12 2.5a2.5 2.5 0 1 0 .01 0M8 14v-3q0-2 2-2h4q2 0 2 2v3M10 9v10M14 9v10M7 17c-6 1.5-4 4.5 5 4.5s11-3 5-4.5',
  [MarkerType.RegionTransition]: 'M12 4h7v16h-7M3 12h11M10 8l4 4-4 4',
  [MarkerType.RopeClimb]:
    'M8.6 8.2a4.6 7 32 1 0 .01 0M12 6.6a4.6 7 32 1 0 .01 0M15.4 5a4.6 7 32 1 0 .01 0M7 18.5q5 3.6 9 1t6-1.2',
  [MarkerType.CliffClimb]: 'M3 21h5v-6h5V9h5V3h3M7 9V3M4 6l3-3 3 3',
  [MarkerType.WeakIce]: 'M2 9h6l2 4 2-7 2 7 2-4h6M3 19q2.25-2 4.5 0t4.5 0 4.5 0 4.5 0',
  [MarkerType.Door]: 'M6 21V3h12v18M3 21h18M14.5 12h.01',
  [MarkerType.Landmark]: 'M6 21V4h12l-3 4.5 3 4.5H6',
  [MarkerType.Cairn]:
    'M5 16h14a2 2 0 0 1 0 4H5a2 2 0 0 1 0-4ZM7 11h10a2 2 0 0 1 0 4H7a2 2 0 0 1 0-4ZM9.5 6h5a2 2 0 0 1 0 4h-5a2 2 0 0 1 0-4Z',
  [MarkerType.Collectible]:
    'M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.3L12 17l-5.6 3.2 1.2-6.3L3 9.6l6.3-.8Z',
  [MarkerType.Machine]: 'M4 4h16v12H4ZM8 20h8M12 16v4M7.5 8h.01M7.5 12h.01M11 8h6M11 12h6',
  [MarkerType.Transmitter]:
    'M12 9v12M8 21h8M12 7a1 1 0 1 0 .01 0M8.5 11.5a5 5 0 0 1 0-7M15.5 11.5a5 5 0 0 0 0-7M5.5 14.5a9 9 0 0 1 0-13M18.5 14.5a9 9 0 0 0 0-13',
  [MarkerType.Trader]: 'M3 8h15M14 4l4 4-4 4M21 16H6M10 12l-4 4 4 4',
};

/** On the bottom end of a rope climb: an arrow, turned to point at the top. */
export const CLIMB_ARROW_ICON = 'M12 20V5M5.5 11L12 4.5l6.5 6.5';
