import { VehicleKind } from '../enums/VehicleKind';

/** Colours of our own shapes, in the inks of the drawn map. */
export const SHAPE_COLORS = {
  edge: '#8d7a5f',
  trunk: '#5b4634',
  needles: '#6b8263',
  needlesTop: '#aebaab',
  needlesSnow: '#fbfdfb',
  needlesUnder: '#4c5f4b',
  snow: '#efece2',
  /** Where snow ends at an edge, such as over the eaves. */
  snowEdge: '#d3d2cb',
  woodBrown: '#7b5b42',
  woodGreen: '#6d7a66',
  woodNatural: '#84715a',
  woodRed: '#80503f',
  woodOld: '#77716a',
  woodDark: '#564335',
  deck: '#8c7458',
  burnt: '#4a413a',
  trailer: '#b9b6a6',
  trailerStripe: '#6f7f7b',
  frame: '#cfc6b0',
  glass: '#3f4e5a',
  door: '#4b3a2e',
  doorMetal: '#8d9491',
  pipe: '#5b5550',
  tank: '#d4d3cb',
  siding: '#d8d3c4',
  sheet: '#8f9a97',
  sheetDark: '#6d7775',
  brick: '#8f6353',
  stone: '#98998c',
  stoneDark: '#7e8075',
  rock: '#83817c',
  rockDark: '#6f6d69',
  hollow: '#1f1d1c',
  rust: '#7a4a3b',
  rustDark: '#5d382e',
  metal: '#c9c4b7',
  mast: '#a5483a',
  flag: '#a33b32',
  speeder: '#b59443',
  truck: '#a87a58',
  plane: '#a9665a',
  tractor: '#7f8d58',
  helicopter: '#a14e3c',
  airliner: '#cfd2c9',
  ship: '#7a4538',
  shipDark: '#4d4a48',
  shipHouse: '#d6d2c4',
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
    trunk: 1.4,
    trunkRadius: 0.3,
    /** From the lowest to the highest: where their branches end, and where they meet at the trunk. */
    whorls: [
      { from: 1.3, to: 5, radius: 2.75 },
      { from: 3.5, to: 7.4, radius: 2.1 },
      { from: 5.9, to: 9.8, radius: 1.35 },
    ],
  },
  /** Trees differ in size by up to this part. */
  treeVariation: 0.35,
  door: { width: 0.95, height: 2 },
  window: { width: 0.95, height: 0.85, sill: 1, frame: 0.1, gap: 3 },
  /** Of snow: thick, and hanging over the walls. */
  roof: { part: 0.42, overhang: 0.45, thickness: 0.3 },
  railing: { height: 0.85, gap: 1.7 },
  cabin: { deck: 0.4, wall: 2.3, porch: 1.5, side: 1 },
  deckCabin: { deck: 0.5, wall: 2.4, around: 1.35 },
  homestead: { wall: 3.6, rise: 0.75, room: 2.1, roomWidth: 2.3, roomWall: 2.7 },
  office: {
    base: 0.7,
    wall: 4.3,
    rise: 0.55,
    porch: 1.3,
    annex: 2.8,
    annexWidth: 3.4,
    storey: 2.3,
  },
  trailer: { lift: 0.6, wall: 2.9 },
  barn: { wall: 4, rise: 0.36, strips: 9 },
  hut: { wall: 2.5, rise: 0.22, pipe: 0.24 },
  blind: { floor: 2, wall: 2.3, half: 1.15, leg: 0.17, stairs: 2 },
  lookout: { floor: 13.5, wall: 2.6, leg: 0.34, stairs: 3, levels: 4, cabin: 6 },
  tunnel: { height: 6.5 },
  watchTower: { height: 9, top: 2.8 },
  waterTower: { legs: 9, tank: 5 },
  /** Metres, or how many times its radius. */
  silo: { height: 13 },
  tank: { perRadius: 1.3 },
  /** Metres over the land under it. */
  wall: { height: 1.3, below: 1 },
  burntHouse: { wall: 2.9, chimney: 6.4 },
  ruin: { wall: 3.6, rise: 0.8 },
  house: { wall: 4.7, storey: 2.4, rise: 0.36, porch: 1.6 },
  farmhouse: { wall: 5.2, storey: 2.6, rise: 0.4, porch: 2.1 },
  church: { wall: 5, rise: 0.6, tower: 3.4, spire: 6 },
  shop: { wall: 3.9, front: 0.7 },
  station: { wall: 3.6, rise: 0.4, platform: 2.2 },
  shelter: { wall: 2.6, rise: 0.25 },
  /** Higher for wider ones, up to `most`. */
  hall: { wall: 5, perWidth: 0.16, most: 13, rise: 0.16 },
  concrete: { wall: 4, perWidth: 0.13, most: 12, storey: 3.2 },
  lighthouse: { height: 15, lamp: 2.4 },
  ship: { hull: 8, bow: 0.3 },
  tower: { height: 17, top: 3.4 },
  mast: { height: 50, foot: 4.5, top: 0.8, levels: 9 },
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

/** Walls of the houses of a village. */
export const HOUSE_COLORS = ['#d8d3c4', '#8fa3a8', '#a9b08c', '#b98f7a', '#c9b98f', '#7f8f96'];

/** The sides of a box: the front is the one towards positive v, see `ShapeFrame`. */
export const SHAPE_SIDES = ['front', 'back', 'left', 'right'] as const;

/** The ways to turn a box by a quarter, in degrees. */
export const QUARTER_TURNS = [0, 90, 180, 270] as const;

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
