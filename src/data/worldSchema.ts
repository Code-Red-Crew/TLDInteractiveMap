import * as z from 'zod';
import { Expansion } from '../enums/Expansion';
import { idSchema, pointSchema } from './schema';

/** Everything is in pixels of `image.width` by `image.height`; the file itself may be smaller. */
export const worldSchema = z.strictObject({
  image: z.strictObject({
    src: z.string().endsWith('.webp'),
    /** The same in the size of a button. */
    smallSrc: z.string().endsWith('.webp'),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
  }),
  regions: z.array(
    z.strictObject({
      id: idSchema,
      /** Its land, as an SVG path. */
      outline: z.string().startsWith('M'),
      /** Middle of its name. */
      label: pointSchema,
      /** Needs a smaller name. */
      isSmall: z.literal(true).optional(),
      /** Only in the game with this expansion. */
      expansion: z.enum(Expansion).optional(),
    }),
  ),
  ways: z.array(
    z.strictObject({
      /** SVG path between the two exits. */
      path: z.string().startsWith('M'),
      /** Leads through a cave, a mine or the dam, or over the sea. */
      isPassage: z.literal(true).optional(),
      ends: z.array(pointSchema.extend({ region: idSchema, marker: idSchema })).length(2),
    }),
  ),
});

export type World = z.infer<typeof worldSchema>;
