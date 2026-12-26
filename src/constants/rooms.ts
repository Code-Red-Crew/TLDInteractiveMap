/** Metres. The walls are cut off low, so that the rooms can be seen into. */
export const ROOM_SIZES = {
  wall: 1.55,
  sill: 0.95,
  thickness: 0.13,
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
};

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
} as const;

/** Rugs differ, always the same way for one rug. */
export const RUG_COLORS = ['#8c4a3d', '#5c6b60', '#8d7446', '#5a5f74'];
