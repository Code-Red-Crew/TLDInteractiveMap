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
  [MarkerType.Bunker]:
    'M12 3.5a8.5 8.5 0 1 0 .01 0M12 9.5a2.5 2.5 0 1 0 .01 0M12 9.5v-6M14.2 13.3l5.2 3M9.8 13.3l-5.2 3',
  [MarkerType.Plants]: 'M12 21v-9M12 15c0-4-3-6-8-6 0 4 3 6 8 6ZM12 12c0-4 3-7 8-7 0 4-3 7-8 7Z',
  [MarkerType.Wood]: 'M6 8a3 4 0 1 0 .01 0M6 8h12a3 4 0 0 1 0 8H6M6 12h.01M12 12h4',
  [MarkerType.Coal]: 'M4 15l3-8 6-3 6 4 1 8-6 4H8ZM7 7l4 5 8-4M11 12l-1 8',
  [MarkerType.FishingSpot]: 'M2.5 12c4-6.5 10-6.5 14 0-4 6.5-10 6.5-14 0ZM16.5 12l5-4v8ZM7 11h.01',
  [MarkerType.Deer]:
    'M12 21c-2 0-3-3-3-6 0-2 1-3 3-3s3 1 3 3c0 3-1 6-3 6ZM10 12C8 10 6 9 6 3M7 7.5L3 6M14 12c2-2 4-3 4-9M17 7.5L21 6',
  [MarkerType.Rabbit]:
    'M9 12C7 8 7 3 8.5 3S11 8 11 11M15 12c2-4 2-9 .5-9S13 8 13 11M12 11c-4 0-6 2-6 5s2 5 6 5 6-2 6-5-2-5-6-5ZM10 15h.01M14 15h.01',
  [MarkerType.Wolf]: 'M4 3l4 5h8l4-5v10l-5 4-3 4-3-4-5-4ZM9 12h.01M15 12h.01',
  [MarkerType.Timberwolf]: 'M4 21c0-6 2-9 6-12V4l3 3 7-4-3 6-4 2c0 4 2 6 2 10Z',
  [MarkerType.Bear]:
    'M6 9a3 3 0 1 1 4-4M18 9a3 3 0 1 0-4-4M12 5c-5 0-7 3-7 8s3 8 7 8 7-3 7-8-2-8-7-8ZM9 11.5h.01M15 11.5h.01M10 15.5h4l-2 2Z',
  [MarkerType.Moose]:
    'M9 14c0-2 1-3 3-3s3 1 3 3v5c0 3-6 3-6 0ZM10 12C6 13 2 10 2 4l3 3 1-4 2 5 2 3M14 12c4 1 8-2 8-8l-3 3-1-4-2 5-2 3',
  [MarkerType.RegionTransition]: 'M12 4h7v16h-7M3 12h11M10 8l4 4-4 4',
  [MarkerType.RopeClimb]: 'M8 3c4 3-4 6 0 9s-4 6 0 9M16.5 20V5M12.5 9l4-4 4 4',
  [MarkerType.Landmark]: 'M6 21V4h12l-3 4.5 3 4.5H6',
  [MarkerType.Collectible]:
    'M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.3L12 17l-5.6 3.2 1.2-6.3L3 9.6l6.3-.8Z',
  [MarkerType.Transmitter]:
    'M12 9v12M8 21h8M12 7a1 1 0 1 0 .01 0M8.5 11.5a5 5 0 0 1 0-7M15.5 11.5a5 5 0 0 0 0-7M5.5 14.5a9 9 0 0 1 0-13M18.5 14.5a9 9 0 0 0 0-13',
};
