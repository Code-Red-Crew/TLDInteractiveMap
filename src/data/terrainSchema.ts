import * as z from 'zod';

/** Pixels of the map from its top-left corner, as x and y one after the other. */
const pointList = z.array(z.number()).refine((list) => list.length % 2 === 0, 'must be pairs');

/** The middle, the long and the short side in map pixels, and how far the long side is turned, in degrees. */
const boxSchema = z.tuple([z.number(), z.number(), z.number(), z.number(), z.number()]);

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
    houses: z.array(boxSchema),
    /** Buildings that are no box, such as the dam. */
    blocks: z.array(outlineSchema),
    vehicles: z.array(boxSchema),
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
export type TerrainOutline = z.infer<typeof outlineSchema>;
