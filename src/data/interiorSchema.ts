import * as z from 'zod';
import { FloorKind } from '../enums/FloorKind';
import { isInside } from '../utils/coordinates';
import { idSchema, markerSchema, pointSchema } from './schema';

const floorSchema = z.strictObject({
  id: idSchema,
  kind: z.enum(FloorKind),
  /** Drawing of the floor. Positions are measured in its pixels, from the top-left corner. */
  plan: z.strictObject({
    /** Path inside public/, without a leading slash. */
    src: z.string().regex(/^interiors\//, 'must start with interiors/'),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
  }),
  /**
   * Of a level of a cave: metres to the east, up and to the south from the corner of the whole cave to that of this plan,
   * so that all levels can be shown as one.
   */
  at: z.tuple([z.number().min(0), z.number().min(0), z.number().min(0)]).optional(),
  /** Ways to other floors, at the spot where they start on this one. */
  stairs: z.array(pointSchema.extend({ to: idSchema })),
  markers: z.array(markerSchema),
});

/** The inside of a building. Made by a script from the game's files; do not edit the JSON by hand. */
export const interiorSchema = z
  .strictObject({
    id: idSchema,
    pixelsPerMetre: z.number().positive(),
    /** File with the floors in 3D, as in `roomsSchema`. Left out when there is none. */
    rooms: z
      .string()
      .regex(/^interiors\//, 'must start with interiors/')
      .optional(),
    /** From the top of the building down. */
    floors: z.array(floorSchema).min(1),
  })
  .superRefine(({ floors }, ctx) => {
    const fail = (floor: number, message: string) =>
      ctx.addIssue({ code: 'custom', path: ['floors', floor], message });
    const floorIds = floors.map(({ id }) => id);
    const markerIds = new Set<string>();

    floors.forEach(({ id, plan, stairs, markers }, index) => {
      if (floorIds.indexOf(id) !== index) fail(index, `duplicate floor id "${id}"`);
      for (const { to, ...point } of stairs) {
        if (to === id || !floorIds.includes(to)) fail(index, `stairs lead to "${to}"`);
        if (!isInside(point, plan)) fail(index, `the stairs to "${to}" are outside the plan`);
      }
      for (const marker of markers) {
        // Links and saved progress do not say the floor.
        if (markerIds.has(marker.id)) fail(index, `duplicate marker id "${marker.id}"`);
        if (!isInside(marker, plan)) fail(index, `marker "${marker.id}" is outside the plan`);
        markerIds.add(marker.id);
      }
    });
  });

export type Interior = z.infer<typeof interiorSchema>;
export type Floor = Interior['floors'][number];
export type Stairs = Floor['stairs'][number];
