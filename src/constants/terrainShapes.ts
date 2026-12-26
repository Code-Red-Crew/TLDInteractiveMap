/** Colours of our own shapes, in the inks of the drawn map. */
export const SHAPE_COLORS = {
  edge: '#8d7a5f',
  trunk: '#5b4634',
  needles: '#5d7157',
  needlesTop: '#7f9079',
  snow: '#ece7da',
  wood: '#8b6a4b',
  woodDark: '#5f4633',
  woodPale: '#a98a66',
  burnt: '#4a413a',
  barn: '#83493a',
  trailer: '#c3bda9',
  trailerStripe: '#6f7f7b',
  frame: '#d9cfb6',
  glass: '#465663',
  door: '#4f3a2b',
  chimney: '#6d6660',
  pipe: '#4b4a48',
  stone: '#a59d90',
  stoneDark: '#8d857a',
  rock: '#83817c',
  rockDark: '#6f6d69',
  hollow: '#1f1d1c',
  rust: '#7f4b3c',
  rustDark: '#673b2f',
  metal: '#c9c4b7',
  plane: '#c9b04a',
  wheel: '#2f2c29',
  log: '#7a5d40',
  logPale: '#967650',
  logEnd: '#b39468',
  slab: '#96724f',
  pole: '#4c3c2e',
} as const;

/**
 * Sizes in metres, or as parts of a building's width. The drawn map does not say them. They are made up and only have
 * to look right, apart from `floor`: that is how high the things on the floor lie over the ground.
 */
export const SHAPE_SIZES = {
  tree: { height: 9.5, radius: 2.7, sides: 7, trunk: 1.4, trunkRadius: 0.35 },
  /** Trees differ in size by up to this part. */
  treeVariation: 0.35,
  door: { width: 1, height: 2 },
  window: { width: 1, height: 0.9, sill: 1, frame: 0.12, gap: 3.2 },
  roof: { part: 0.42, overhang: 0.5, thickness: 0.22 },
  cabin: { wall: 2.8, chimney: 0.8, porch: 1.3 },
  office: { wall: 5.2, storey: 2.6 },
  trailer: { lift: 0.5, wall: 2.6 },
  barn: { wall: 3.8, door: 3 },
  hut: { wall: 2.2, pipe: 0.2 },
  blind: { floor: 2, wall: 1.9, leg: 0.2 },
  lookout: { floor: 13.5, wall: 2.6, leg: 0.4, deck: 1.4, storeys: 3 },
  ruin: { least: 0.5, most: 2.6, thickness: 0.3 },
  block: { heightPart: 0.22, min: 2.8, max: 9 },
  /** Walls at least this long have pillars, such as those of the dam. */
  pillar: { from: 14, gap: 7, width: 1.1, depth: 0.8, below: 1.4 },
  cave: { width: 3.2, height: 2.7 },
  car: { wheel: 0.6, body: 0.9, cabin: 0.65 },
  truck: { wheel: 0.8, bed: 0.7, cab: 1.9 },
  wagon: { from: 8.5, lift: 1, wall: 2.8 },
  speeder: { lift: 0.7, wall: 1.9 },
  plane: { height: 1.7, span: 9 },
  log: { heightPart: 0.4, min: 0.6, max: 2.4, trunk: 1.4 },
  slab: { over: 0.5, thickness: 0.5, support: 0.45, supportFrom: 1.8 },
  pole: { height: 9, width: 0.35, bar: 2.6 },
} as const;

/** The sides of a box: the front is the one towards positive v, see `ShapeFrame`. */
export const SHAPE_SIDES = ['front', 'back', 'left', 'right'] as const;

/** The ways to turn a box by a quarter, in degrees. */
export const QUARTER_TURNS = [0, 90, 180, 270] as const;
