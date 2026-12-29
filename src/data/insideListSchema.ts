import * as z from 'zod';
import { MarkerType } from '../enums/MarkerType';

/** One line of the list of all insides in the workshop. */
const listedInsideSchema = z.object({
  /** Of the interior. */
  id: z.string(),
  /** Of the first marker that has it. */
  name: z.string(),
  type: z.enum(MarkerType),
  /** It stands open on the map, such as a wagon or a small cave: the game has no scene of its own for it. */
  isOnMap: z.boolean(),
  has3D: z.boolean(),
  floors: z.number(),
  markers: z.number(),
  /** The one that a player comes in on. */
  floorId: z.string(),
  /** Every marker that has it. */
  places: z
    .array(
      z.object({
        regionId: z.string(),
        regionName: z.string(),
        markerId: z.string(),
        /** Set when it is only one of the insides that the marker can have. */
        layoutId: z.string().optional(),
      }),
    )
    .min(1),
});

export const insideListSchema = z.array(listedInsideSchema);
export type ListedInside = z.infer<typeof listedInsideSchema>;
