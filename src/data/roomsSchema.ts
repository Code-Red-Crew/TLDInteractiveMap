import * as z from 'zod';
import { FurnitureKind } from '../enums/FurnitureKind';
import { idSchema } from './schema';

const four = z.tuple([z.number(), z.number(), z.number(), z.number()]);
const spot = z.tuple([z.number(), z.number()]);

const furnitureSchema = z.strictObject({
  kind: z.enum(FurnitureKind),
  /** The middle, the size along the front and from the front to the back, and how far it is turned, in degrees. */
  box: z.tuple([z.number(), z.number(), z.number(), z.number(), z.number()]),
  /** Metres over the floor. */
  bottom: z.number(),
  top: z.number(),
});

const roomSchema = z.strictObject({
  /** That of the floor. */
  id: idSchema,
  /** Rectangles that the floor is made of, from corner to corner. */
  boards: z.array(four),
  /** Lines where walls stand under the height of windows, and at that height. Where only the first has one is a window. */
  low: z.array(four),
  high: z.array(four),
  /** Of railings and pillars: the spot, how thick it is, and whether it is as high as the walls (1) or a railing (0). */
  posts: z.array(z.tuple([z.number(), z.number(), z.number(), z.literal([0, 1])])),
  furniture: z.array(furnitureSchema),
  /** Staircases to other floors: where they start on this floor, where they end, and how many metres they go up, or down. */
  stairs: z.array(z.strictObject({ from: spot, to: spot, rise: z.number() })),
});

/** The floors of a building in 3D. Positions are pixels of the plans. */
export const roomsSchema = z.strictObject({ floors: z.array(roomSchema).min(1) });

export type Room = z.infer<typeof roomSchema>;
export type Furniture = z.infer<typeof furnitureSchema>;
