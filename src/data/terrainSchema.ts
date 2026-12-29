import * as z from 'zod';
import {
  PIECE_NUMBERS,
  THING_NUMBERS,
  TREE_NUMBERS,
  WHEEL_NUMBERS,
} from '../constants/terrainShapes';
import { BlockRoof } from '../enums/BlockRoof';
import { Pattern } from '../enums/Pattern';
import { SurvivalMode } from '../enums/SurvivalMode';
import { VehicleKind } from '../enums/VehicleKind';

/** Whole numbers, checked in one go: these lists have up to a million of them, and one check for each takes a while. */
const wholeNumbers = z.custom<number[]>(
  (list) => Array.isArray(list) && list.every(Number.isInteger),
  'must be a list of whole numbers',
);

/** Pixels of the map from its top-left corner, as x and y one after the other. */
const pointList = z.array(z.number()).refine((list) => list.length % 2 === 0, 'must be pairs');

/** The middle, the long and the short side in map pixels, and how far the long side is turned, in degrees. */
const boxSchema = z.tuple([z.number(), z.number(), z.number(), z.number(), z.number()]);

const spotSchema = z.tuple([z.number(), z.number()]);

/** A colour as one number, a `Pattern` and how strong it is, in hundredths. */
const paintSchema = z.tuple([z.number().int(), z.enum(Pattern), z.number().int().min(0).max(99)]);

/** Paints from the bottom up: the height of the upper edge of each, null for the last one, and the paint. */
const bandsSchema = z.array(z.tuple([z.number().nullable(), ...paintSchema.def.items])).min(1);

/** One side of a block: how far it is under the edge of the roof, and its paints from the bottom up. */
const wallSchema = z.strictObject({
  inset: z.number().nonnegative(),
  bands: bandsSchema,
});

/**
 * A part of a building with a roof, as large as it is in the game. Heights are metres, as those of the land. The angle goes
 * all the way around, as the back of a block can be higher than its front.
 */
const blockSchema = z
  .strictObject({
    box: boxSchema,
    roof: z.enum(BlockRoof),
    /** Of the lowest edge of the roof, and its highest line if it is not flat. Both are the top of it. */
    eaves: z.number(),
    ridge: z.number().optional(),
    /** Where its walls begin, if that is not on the land. */
    base: z.number().optional(),
    /** The front, left, back and right one, seen from above. Null where it is open. */
    walls: z.array(wallSchema.nullable()).length(4),
    /** The paint of the roof. */
    cover: paintSchema.optional(),
    /**
     * Snow on a part of the roof. The grid says how much of it is around spots, from 0 to 9: `across` of them from the left
     * to the right in each row, and the rows from the back to the front.
     */
    snow: z
      .strictObject({
        paint: paintSchema,
        across: z.number().int().min(2),
        grid: z.string().regex(/^\d+$/),
      })
      .refine(
        ({ across, grid }) => grid.length % across === 0,
        'the rows must be as long as each other',
      )
      .optional(),
  })
  .refine(
    ({ roof, eaves, ridge }) =>
      roof === BlockRoof.Flat ? ridge === undefined : (ridge ?? -Infinity) >= eaves,
    'a roof that is not flat needs a ridge over its eaves',
  );

/** Upright and round, such as a tank. Centimetres from the middle of its building, heights as those of the land. */
const roundSchema = z.strictObject({
  at: spotSchema,
  /** From the bottom up: a height and how far the wall is from the middle there. */
  levels: z.array(spotSchema).min(2),
  bands: bandsSchema,
  top: paintSchema,
});

/** The skin of something like the body of a plane: rings of spots along it, and a colour for each field between two rings. */
const hullSchema = z
  .strictObject({
    /** How many spots each ring has. */
    around: z.number().int().min(3),
    /** Three numbers for each, as the middle of a piece. -1, -1, -1 is where it is open. */
    spots: z.array(z.number().int()),
    /** From the first ring on, each field between a spot and the next one around. -1 is where it is open. */
    colors: z.array(z.number().int()),
  })
  .refine(
    ({ around, spots, colors }) => spots.length === 3 * (colors.length + around),
    'there must be one ring more than rows of fields',
  );

/** A shape of flat sides, each in one colour. Equal things share one. */
export const modelSchema = z
  .strictObject({
    /** Three numbers for each, in centimetres from the middle of the shape. */
    spots: wholeNumbers,
    sides: z.array(
      z.strictObject({
        color: z.number().int().min(0).max(0xffffff),
        /** Three for each triangle: which of the spots its corners are. */
        corners: wholeNumbers,
      }),
    ),
  })
  .refine(
    ({ spots, sides }) =>
      sides.every(
        ({ corners }) =>
          corners.length % 3 === 0 &&
          corners.every((corner) => corner >= 0 && 3 * corner < spots.length),
      ),
    'each triangle needs three spots of the shape',
  );

const modelPlaceSchema = z.strictObject({
  /** Which of the `models` of the map. */
  of: z.number().int().min(0),
  /** Where the middle of the shape is, as that of a piece. */
  at: z.tuple([z.number().int(), z.number().int(), z.number().int()]),
  /** Tenths of a degree, clockwise. */
  turn: z.number().int(),
});

/** Something that stands in many places, such as a fence, a dock or a pile of logs. */
export const thingSchema = z.strictObject({
  /** Which of the `models` of the map. */
  of: z.number().int().min(0),
  /**
   * `THING_NUMBERS` numbers for each place: x and z from the corner of the map and the height over the sea between them,
   * in centimetres; the turns around the upright axis, the one to the east and the one to the south, in tenths of a
   * degree; and the size along each axis of the shape in hundredths.
   */
  places: wholeNumbers.refine(
    (list) => list.length % THING_NUMBERS === 0,
    'each place needs all of its numbers',
  ),
});

const lootSchema = z.strictObject({ marker: z.string(), things: z.array(thingSchema) });

/** Trees of one kind, in all of their places. */
const treeKindSchema = z.strictObject({
  /** Which of the `models` of the map, and which one with few sides for those far away. Their foot is at 0. */
  near: z.number().int().min(0),
  far: z.number().int().min(0),
  /**
   * `TREE_NUMBERS` numbers for each: x and z from the corner of the map and the height of its foot over the sea between
   * them, in decimetres; its size in thousandths; how wide it is for that size in hundredths; and its turn, clockwise in
   * tenths of a degree.
   */
  places: wholeNumbers.refine(
    (list) => list.length % TREE_NUMBERS === 0,
    'each tree needs all of its numbers',
  ),
});

const houseSchema = z.strictObject({
  box: boxSchema,
  blocks: z.array(blockSchema).optional(),
  /**
   * Beams, boards, windows, doors and other parts that are a box, `PIECE_NUMBERS` numbers for each, one after the other:
   * the middle from that of the building and its height over the sea in centimetres, length, height and depth in
   * centimetres, three turns in tenths of a degree, the colour, and the pattern times 100 with its strength.
   */
  pieces: z
    .array(z.number().int())
    .refine((list) => list.length % PIECE_NUMBERS === 0, 'each piece needs all of its numbers')
    .optional(),
  rounds: z.array(roundSchema).optional(),
  hulls: z.array(hullSchema).optional(),
  model: modelPlaceSchema.optional(),
  /**
   * `WHEEL_NUMBERS` numbers for each: the middle as that of a piece, the radius and the width in centimetres, the turn of its
   * axle in tenths of a degree, the colour, and the pattern times 100 with its strength.
   */
  wheels: z
    .array(z.number().int())
    .refine((list) => list.length % WHEEL_NUMBERS === 0, 'each wheel needs all of its numbers')
    .optional(),
});

/** What stands at a place in one of its states. */
const stateSchema = z.strictObject({
  houses: z.array(houseSchema),
  things: z.array(thingSchema),
});

/** A building that has burnt down in some runs, picked at random or by the difficulty. */
const burnableSchema = z
  .strictObject({
    /** The id of its marker. */
    marker: z.string(),
    /** In how many of the versions of its place it has burnt down. */
    burntIn: z.number().int().min(0),
    of: z.number().int().min(1),
    /** Where it has burnt down in every run. The versions are for the other difficulties. */
    burntAt: z.array(z.enum(SurvivalMode)).min(1).optional(),
    /** How the map shows it until the player changes that. */
    startsBurnt: z.boolean(),
    standing: stateSchema,
    burnt: stateSchema,
  })
  .refine(({ burntIn, of }) => burntIn < of, 'it has to stand in some versions')
  .refine(({ burntIn, burntAt }) => burntIn > 0 || burntAt, 'it has to burn down somewhere');

/** A climbing rope, from its anchor down. */
const ropeSchema = z.strictObject({
  /** The id of its marker. */
  marker: z.string(),
  /** Its way: x and z from the corner of the map with the height over the sea between them, in centimetres. */
  points: wholeNumbers.refine(
    (list) => list.length % 3 === 0 && list.length >= 6,
    'must be points with heights',
  ),
  /** It hangs there when the game starts. Otherwise the player brings one. */
  hasRope: z.boolean(),
});

const vehicleSchema = z.strictObject({
  box: boxSchema,
  /** Left out when it is not known: junk. */
  kind: z.enum(VehicleKind).optional(),
  /** Metres, for one that stands over the land: on a bridge. */
  height: z.number().optional(),
});

/** The mouth of a cave that was put where it stands by hand: the others follow the land. */
const mouthSchema = z.strictObject({
  /** Map pixels. */
  x: z.number(),
  y: z.number(),
  /** Of its ground, in metres. */
  height: z.number(),
  /** Degrees, clockwise. At 0 it opens to the south. */
  turn: z.number(),
});

/** A track: x and y in map pixels and the height of its bed in metres, one point after the other. */
const railSchema = z
  .array(z.number())
  .refine((list) => list.length % 3 === 0 && list.length >= 6, 'must be points with heights');

/** An outline that is not a box, clockwise on the map. */
const outlineSchema = z
  .strictObject({
    points: pointList,
    /** Which points make the triangles that fill it: three at a time. */
    triangles: z.array(z.number().int().nonnegative()),
  })
  .refine(
    ({ points, triangles }) => triangles.every((index) => index < points.length / 2),
    'a triangle names a point that is not there',
  );

/**
 * What the 3D map of a region is built from: the land, and where our own simple shapes stand on it. All of it comes
 * from the drawn map, so both maps show the same.
 */
export const terrainSchema = z
  .strictObject({
    metresPerPixel: z.number().positive(),
    /** Points of the grid of heights, which reaches from edge to edge of the map. */
    columns: z.number().int().min(2),
    rows: z.number().int().min(2),
    /** Metres that one step of `heights` stands for. */
    heightStep: z.number().positive(),
    /**
     * From the north-west, row by row. Each is the difference to the one before it in its row, and the first of a row to
     * the one above it: small numbers make a small file. Null where the map has no land; the next one counts from 0.
     */
    heights: z.custom<(number | null)[]>(
      (list) =>
        Array.isArray(list) && list.every((value) => value === null || Number.isInteger(value)),
      'must be a list of whole numbers or null',
    ),
    /** Trees that stand on the land, in a size of our own. */
    trees: pointList,
    /** Trees of the region's own kinds. */
    forest: z.array(treeKindSchema).optional(),
    poles: pointList,
    houses: z.array(houseSchema),
    models: z.array(modelSchema).optional(),
    things: z.array(thingSchema).optional(),
    burnable: z.array(burnableSchema).optional(),
    /** What markers stand for, such as a body or a backpack. Each is there while its marker is shown. */
    loot: z.array(lootSchema).optional(),
    ropes: z.array(ropeSchema).optional(),
    /** By the ids of markers that are not on the land, such as those on a rock: their height over the sea in metres. */
    markerHeights: z.record(z.string(), z.number()).optional(),
    /** Mouths of caves, which open downhill. */
    caves: pointList,
    mouths: z.array(mouthSchema).optional(),
    /** Buildings that are no box, such as the dam. */
    blocks: z.array(outlineSchema),
    tunnels: z.array(outlineSchema),
    rails: z.array(railSchema),
    /** Low walls beside roads, and rubble. */
    walls: z.array(outlineSchema),
    vehicles: z.array(vehicleSchema),
    /** Large pieces of something that crashed. */
    wrecks: z.array(outlineSchema),
    /** Fallen trees and piles of logs. */
    logs: z.array(boxSchema),
    /** Docks and bridges. */
    slabs: z.array(outlineSchema),
    /** Bridges that are among the things: a track over one needs no supports. */
    decks: z.array(outlineSchema).optional(),
  })
  .refine(
    ({ columns, rows, heights }) => heights.length === columns * rows,
    'the grid needs a height for each of its points',
  )
  .refine(
    ({ houses, things = [], burnable = [], loot = [], forest = [], models = [] }) =>
      [
        { houses, things },
        ...loot.map((one) => ({ houses: [], things: one.things })),
        ...burnable.flatMap(({ standing, burnt }) => [standing, burnt]),
      ].every(
        (state) =>
          state.houses.every(({ model }) => !model || model.of < models.length) &&
          state.things.every(({ of }) => of < models.length),
      ) && forest.every(({ near, far }) => Math.max(near, far) < models.length),
    'a building, a thing or a tree needs a shape that the map has',
  );

export type Terrain = z.infer<typeof terrainSchema>;
export type TerrainBox = z.infer<typeof boxSchema>;
export type TerrainBlock = z.infer<typeof blockSchema>;
export type TerrainPaint = z.infer<typeof paintSchema>;
export type TerrainBands = z.infer<typeof bandsSchema>;
export type TerrainRound = z.infer<typeof roundSchema>;
export type TerrainModel = z.infer<typeof modelSchema>;
export type TerrainThing = z.infer<typeof thingSchema>;
export type TerrainLoot = z.infer<typeof lootSchema>;
export type TerrainRope = z.infer<typeof ropeSchema>;
export type TerrainState = z.infer<typeof stateSchema>;
export type TerrainBurnable = z.infer<typeof burnableSchema>;
export type TerrainTreeKind = z.infer<typeof treeKindSchema>;
export type TerrainHull = z.infer<typeof hullSchema>;
export type TerrainHouse = z.infer<typeof houseSchema>;
export type TerrainMouth = z.infer<typeof mouthSchema>;
export type TerrainRail = z.infer<typeof railSchema>;
export type TerrainVehicle = z.infer<typeof vehicleSchema>;
export type TerrainOutline = z.infer<typeof outlineSchema>;
