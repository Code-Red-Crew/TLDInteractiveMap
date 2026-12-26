import * as z from 'zod';
import { SHAPE_SIDES } from '../constants/terrainShapes';
import { BlockRoof } from '../enums/BlockRoof';
import { BuildingKind } from '../enums/BuildingKind';
import { VehicleKind } from '../enums/VehicleKind';

/** Pixels of the map from its top-left corner, as x and y one after the other. */
const pointList = z.array(z.number()).refine((list) => list.length % 2 === 0, 'must be pairs');

/** The middle, the long and the short side in map pixels, and how far the long side is turned, in degrees. */
const boxSchema = z.tuple([z.number(), z.number(), z.number(), z.number(), z.number()]);

const spotSchema = z.tuple([z.number(), z.number()]);

/**
 * A part of a building as large as it is in the game. Heights are metres, as those of the land. The angle goes all the way
 * around, as the back of a block can be higher than its front.
 */
const blockSchema = z
  .strictObject({
    box: boxSchema,
    roof: z.enum(BlockRoof),
    /** Of the lowest edge of the roof, and its highest line if it is not flat. Both are the top of it. */
    eaves: z.number(),
    ridge: z.number().optional(),
    /** Where its walls begin, if it stands on legs. */
    base: z.number().optional(),
    /** Only a roof on posts, perhaps with a floor under it and walls on some sides. */
    open: z.literal(true).optional(),
    walls: z.array(z.enum(SHAPE_SIDES)).optional(),
    floor: z.number().optional(),
    /**
     * Burnt down: how high its walls still are at its corners and between them, clockwise from the back left, around a
     * heap as high as `floor`.
     */
    rim: z.array(z.number()).length(8).optional(),
  })
  .refine(
    ({ roof, eaves, ridge }) =>
      roof === BlockRoof.Flat ? ridge === undefined : (ridge ?? -Infinity) >= eaves,
    'a roof that is not flat needs a ridge over its eaves',
  );

const houseSchema = z.strictObject({
  box: boxSchema,
  /** Left out for buildings that the map has no marker for: a plain shed. */
  kind: z.enum(BuildingKind).optional(),
  /** The spot of its marker, which is at the entrance. Of a ship that of its mast. */
  door: spotSchema.optional(),
  /** How it is built, if it is made of boxes. Others, such as towers, are drawn after their kind. */
  blocks: z.array(blockSchema).min(1).optional(),
  /** How high its top is, for those without blocks: metres, as the land. */
  top: z.number().optional(),
  /** And where its foot is, which can be on something that is not land. */
  base: z.number().optional(),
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
  );

export type Terrain = z.infer<typeof terrainSchema>;
export type TerrainBox = z.infer<typeof boxSchema>;
export type TerrainBlock = z.infer<typeof blockSchema>;
export type TerrainHouse = z.infer<typeof houseSchema>;
export type TerrainVehicle = z.infer<typeof vehicleSchema>;
export type TerrainOutline = z.infer<typeof outlineSchema>;
