/** Metres. The walls are cut off low, so that the rooms can be seen into. */
export const ROOM_SIZES = {
  wall: 1.55,
  sill: 0.95,
  /** Where the building was cut for the lower and the higher lines of its walls. */
  cuts: [0.55, 1.3],
  /** The thinnest post. */
  post: 0.06,
  /** Stairs to a higher floor end at this height, as cut off as the walls. */
  stairs: 1.9,
  step: 0.2,
  stairsWidth: 0.95,
  /** A pipe or a high shelf is cut off too. */
  highest: 2.1,
  /** Of the boards of the floor. */
  board: 0.24,
  slab: 0.18,
} as const;

/** Metres. The rock around a cave is cut off as well. */
export const CAVE_SIZES = {
  /** Over the ground beside it, and how much that differs. */
  wall: 1.7,
  uneven: 0.7,
  /** How far the rock goes outwards. */
  thick: 1.3,
  /** Its face leans out by this much. */
  lean: 0.45,
  /** Between two edges of the rock. */
  piece: 1.1,
  /** Around a way out it is open, down to this height. */
  way: 2.4,
  open: 0.12,
  /** Below the lowest ground. */
  base: 0.8,
};
/** Which walls lean, as under a roof. Lengths are metres. */
export const LEANING_WALLS = {
  /** The steps of stairs lean as well, but are narrower. */
  shortest: 2.6,
  /** Between the lower and the higher line. */
  farthest: 1.25,
  /** The shares of a wall that count as nearly nothing and as nearly all of it. */
  little: 0.3,
  most: 0.7,
  /** The sine of the angle between two walls that still count as parallel. */
  turned: 0.1,
} as const;

/**
 * The picture of the ground of a cave: `pixels` on each side, `facet` metres between the corners of its facets, `uneven`
 * how far a corner is moved as a part of that, and `underRock` metres that the ground goes on under the rock around it.
 */
export const CAVE_PICTURE = { pixels: 1024, facet: 1.3, uneven: 0.7, underRock: 0.8 };

/** Pixels for each metre of the picture of a floor, and the most on its longer side. */
export const FLOOR_PICTURE = { pixelsPerMetre: 90, most: 4096 };

export const ROOM_COLORS = {
  board: '#a98a66',
  boardOther: '#a08160',
  boardGap: 'rgb(60 42 28 / 45%)',
  slab: '#6b5542',
  wall: '#cfc4a8',
  wallTop: '#3a332b',
  stairs: '#8c6f50',
  stairsTop: '#b0926d',
  wood: '#8a6a4b',
  woodDark: '#5f4836',
  woodPale: '#b2946f',
  metal: '#8b9391',
  metalDark: '#59605f',
  iron: '#3b3a39',
  ember: '#d4683a',
  white: '#dcdad0',
  linen: '#d9d2bf',
  blanket: '#7d4b3e',
  cushion: '#6f7d6a',
  screen: '#33464f',
  lamp: '#b7d08a',
  cardboard: '#a9855a',
  barrel: '#54707c',
  pot: '#9a5f42',
  leaves: '#66794f',
  ground: '#8f8a81',
  /** Levels of a cave under the one that is shown alone. */
  groundBelow: '#bfb39d',
  groundFacets: ['#8f8a81', '#89847b', '#959087', '#8c877d'],
  rock: '#76736d',
  rockOther: '#6a6762',
  rockTop: '#4d4a46',
  tyre: '#2f2c29',
  wagon: '#8a5f4b',
  speeder: '#b99a55',
  truck: '#ad7f5c',
  truckWreck: '#9d7e6b',
  truckPrison: '#63727c',
  sedan: '#8b9ea0',
  sedanWreck: '#8a9088',
  tractor: '#84925f',
  helicopter: '#a14e3c',
  airliner: '#c6c9c0',
  plane: '#a9665a',
  glass: '#9fb4b6',
  seat: '#cfc4a6',
  seatBack: '#bdb08f',
  cover: '#b89f62',
  lampRed: '#a8503c',
} as const;

/** Rugs differ, always the same way for one rug. */
export const RUG_COLORS = ['#8c4a3d', '#5c6b60', '#8d7446', '#5a5f74'];
