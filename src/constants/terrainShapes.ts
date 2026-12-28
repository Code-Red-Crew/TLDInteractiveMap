import { VehicleKind } from '../enums/VehicleKind';

/** Colours of our own shapes, in the inks of the drawn map. */
export const SHAPE_COLORS = {
  rope: '#f2c777',
  /** Where the player has to bring one: as its badge, but bright enough for dark rock. */
  ropeMissing: '#ff5b3d',
  edge: '#8d7a5f',
  trunk: '#5b4634',
  needles: '#6b8263',
  needlesTop: '#aebaab',
  needlesSnow: '#fbfdfb',
  needlesUnder: '#4c5f4b',
  snow: '#efece2',
  /** Where snow ends at an edge, such as over the eaves. */
  snowEdge: '#d3d2cb',
  woodGreen: '#6d7a66',
  woodRed: '#80503f',
  woodDark: '#564335',
  deck: '#8c7458',
  glass: '#3f4e5a',
  pipe: '#5b5550',
  siding: '#d8d3c4',
  stone: '#98998c',
  stoneDark: '#7e8075',
  rock: '#83817c',
  rockDark: '#6f6d69',
  hollow: '#1f1d1c',
  rust: '#7a4a3b',
  rustDark: '#5d382e',
  metal: '#c9c4b7',
  speeder: '#b59443',
  truck: '#a87a58',
  plane: '#a9665a',
  tractor: '#7f8d58',
  helicopter: '#a14e3c',
  airliner: '#cfd2c9',
  lamp: '#e8cf7a',
  wheel: '#2f2c29',
  hub: '#8f8b84',
  bed: '#a39b8e',
  sleeper: '#5a4736',
  rail: '#6f6660',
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
  tree: {
    sides: 8,
    farSides: 4,
    /** Every other branch is only this part as long. */
    short: 0.7,
    trunk: 1.4,
    trunkRadius: 0.3,
    /** From the lowest to the highest: where their branches end, and where they meet at the trunk. */
    whorls: [
      { from: 1.3, to: 5, radius: 2.75 },
      { from: 3.5, to: 7.4, radius: 2.1 },
      { from: 5.9, to: 9.8, radius: 1.35 },
    ],
  },
  /** Thicker than a real one, or it could not be seen. One that is not there yet is drawn in dashes. */
  rope: { thickness: 0.55, dash: 2.2, gap: 1.3 },
  /** Trees differ in size by up to this part. */
  treeVariation: 0.35,
  door: { width: 0.95, height: 2 },
  /** Of snow: thick, and hanging over the walls. */
  roof: { part: 0.42, overhang: 0.45, thickness: 0.3 },
  tunnel: { height: 6.5 },
  /** Metres over the land under it. */
  wall: { height: 1.3, below: 1 },
  /** `band` is the painted part of the hull under its deck. */
  ship: { hull: 8, bow: 0.3, band: 2.2 },
  mast: { height: 50, foot: 4.6, top: 2.6, levels: 11, antenna: 4 },
  block: { heightPart: 0.22, min: 2.8, max: 9 },
  /** Walls at least this long have pillars, such as those of the dam. */
  pillar: { from: 8, gap: 5.5, width: 1.1, depth: 0.8, below: 1.4 },
  cave: { width: 3.2, height: 2.7 },
  /** `wheel` is its radius. */
  car: { wheel: 0.34, body: 0.8, cabin: 0.65 },
  truck: { wheel: 0.4, bed: 0.85, cab: 1.6, rack: 1.75 },
  wagon: { from: 8.5, lift: 1.1, wall: 3.4 },
  speeder: { lift: 0.9, wall: 2.8, cupola: 1.3 },
  lorry: { box: 2.6 },
  locomotive: { hood: 2.3, cab: 2.9 },
  oreWagon: { wall: 2.3 },
  /** The steepest that a vehicle leans, as height per length, and how far bumps under it may lift it. */
  vehicle: { steepest: 0.45, bump: 0.35 },
  container: { height: 2.6 },
  boat: { height: 0.65 },
  /** What is not known. */
  junk: { height: 0.6 },
  plane: { height: 1.7, span: 9 },
  airliner: { height: 3.6 },
  log: { heightPart: 0.4, min: 0.6, max: 2.4, trunk: 1.4 },
  slab: { over: 0.5, thickness: 0.5, support: 0.45, supportFrom: 1.8 },
  pole: { height: 9, width: 0.35, bar: 2.6 },
} as const;

/** Metres between the rails of a track. */
export const RAIL_GAUGE = 1.5;

/** Metres. The sleepers are fewer than in truth: more could not be told apart from far. */
export const RAILWAY_SIZES = {
  bed: { top: 2.9, bottom: 4.6, depth: 0.7 },
  sleeper: { every: 1.3, length: 2.5, width: 0.32, height: 0.12 },
  rail: { width: 0.12, height: 0.17 },
  /** `half` is from the middle to a post at its top, `spread` how much further it is out for each metre down. */
  trestle: { every: 7, half: 1.4, spread: 0.09, beam: 6, post: 0.34, highest: 100 },
  /** Higher over the land than this it is on a bridge, without a bed. */
  bridgeFrom: 1,
  /** How near the middle of a train is to a track that it stands on, and how far it may be turned from it, in degrees. */
  onTrack: { reach: 1.6, turn: 14 },
} as const;

/** How round a wheel is, and which part of it is not tyre. */
export const WHEEL_SIDES = 12;
export const WHEEL_HUB = 0.52;

/** Metres. */
export const SHAPE_WHEELS = {
  car: { radius: 0.34, width: 0.24 },
  railway: { radius: 0.42, width: 0.13 },
  steam: { radius: 0.72, width: 0.13 },
  tractorBack: { radius: 0.85, width: 0.5 },
  tractorFront: { radius: 0.55, width: 0.3 },
  plane: { radius: 0.32, width: 0.2 },
  dumpTruck: { radius: 1.05, width: 0.75 },
} as const;

/** Metres. What is not measured of buildings. */
export const BUILDING_SIZES = {
  roof: 0.2,
  /** How far walls go into the land. */
  below: 0.3,
  /** Under the edge of the roof, beside a side that has no wall. */
  inset: 0.3,
  shed: 2.6,
  /** Of the pattern on the skin of a hull, in hundredths. */
  hullStrength: 14,
  /** How high snow lies over a roof, and from how many ninths of the ground around a spot on there is some. */
  snow: 0.28,
  leastSnow: 4.5,
  /** How round roofs and tanks are. */
  archParts: 12,
  roundSides: 20,
} as const;

/** How many numbers the files of the 3D maps have for each part of a building that is a box. */
export const PIECE_NUMBERS = 11;
export const WHEEL_NUMBERS = 8;
/** The same for each place of a thing that stands in many. */
export const THING_NUMBERS = 9;
/** The same for each tree of a forest. */
export const TREE_NUMBERS = 6;
/** Their turns are in tenths of a degree. */
export const TENTHS_IN_RADIANS = Math.PI / 1800;
/** What the graphics card gets for each corner of a shape: position, direction, colour and pattern, so many numbers each. */
export const SHAPE_INPUTS = [3, 3, 3, 1] as const;
/** The same for each tree: its place and size, and its turn with how wide it is. */
export const TREE_INPUTS = [4, 2] as const;
export const CORNER_NUMBERS = 10;

/** The sides of a box: the front is the one towards positive v, see `ShapeFrame`. */
export const SHAPE_SIDES = ['front', 'back', 'left', 'right'] as const;

/** Those that run on a track. */
export const RAIL_VEHICLES: ReadonlySet<VehicleKind> = new Set([
  VehicleKind.Wagon,
  VehicleKind.LogWagon,
  VehicleKind.FlatWagon,
  VehicleKind.OreWagon,
  VehicleKind.Speeder,
  VehicleKind.Locomotive,
  VehicleKind.SteamLocomotive,
]);

/** Numbers of each point of the land for the graphics card: its position and direction. */
export const LAND_POINT_NUMBERS = 6;
/** Numbers that a list for the graphics card has room for at first. It grows from there. */
export const FIRST_ROOM = 1024;
