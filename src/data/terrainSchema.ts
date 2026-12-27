import * as z from 'zod';
import { PIECE_NUMBERS, WHEEL_NUMBERS } from '../constants/terrainShapes';
import { BlockRoof } from '../enums/BlockRoof';
import { Pattern } from '../enums/Pattern';
import { VehicleKind } from '../enums/VehicleKind';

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
const modelSchema = z
  .strictObject({
    /** Three numbers for each, in centimetres from the middle of the shape. */
    spots: z.array(z.number().int()),
    sides: z.array(
      z.strictObject({
        color: z.number().int().min(0).max(0xffffff),
        /** Three for each triangle: which of the spots its corners are. */
        corners: z.array(z.number().int().min(0)),
      }),
    ),
  })
  .refine(
    ({ spots, sides }) =>
      sides.every(
        ({ corners }) =>
          corners.length % 3 === 0 && corners.every((corner) => 3 * corner < spots.length),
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

const vehicleSchema = z.strictObject({
  box: boxSchema,
  /** Left out when it is not known: junk. */
  kind: z.enum(VehicleKind).optional(),
  /** Metres, for one that stands over the land: on a bridge. */
  height: z.number().optional(),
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
    heights: z.array(z.number().int().nullable()),
    trees: pointList,
    poles: pointList,
    houses: z.array(houseSchema),
    models: z.array(modelSchema).optional(),
    /** Mouths of caves. */
    caves: pointList,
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
  })
  .refine(
    ({ columns, rows, heights }) => heights.length === columns * rows,
    'the grid needs a height for each of its points',
  )
  .refine(
    ({ houses, models = [] }) => houses.every(({ model }) => !model || model.of < models.length),
    'a building needs a shape that the map has',
  );

export type Terrain = z.infer<typeof terrainSchema>;
export type TerrainBox = z.infer<typeof boxSchema>;
export type TerrainBlock = z.infer<typeof blockSchema>;
export type TerrainPaint = z.infer<typeof paintSchema>;
export type TerrainBands = z.infer<typeof bandsSchema>;
export type TerrainRound = z.infer<typeof roundSchema>;
export type TerrainModel = z.infer<typeof modelSchema>;
export type TerrainHull = z.infer<typeof hullSchema>;
export type TerrainHouse = z.infer<typeof houseSchema>;
export type TerrainVehicle = z.infer<typeof vehicleSchema>;
export type TerrainOutline = z.infer<typeof outlineSchema>;
