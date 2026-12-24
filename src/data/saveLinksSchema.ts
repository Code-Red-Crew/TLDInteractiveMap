import * as z from 'zod';

/** One of the things that a random group of the game picks from. */
const pickSchema = z.strictObject({
  /** Ids that the group can have in a save. */
  group: z.array(z.string()).min(1),
  name: z.string(),
  x: z.number(),
  z: z.number(),
});

/** An object of the game that a marker stands for, as a save refers to it. */
const savedObjectSchema = z.strictObject({
  /** Ids that the container can have in a save. */
  container: z.array(z.string()).min(1).optional(),
  /** The item's name in the game's files, and where it lies, in metres (x and z). */
  item: z.tuple([z.string(), z.number(), z.number()]).optional(),
  /** A spot where the game puts some of these items: their names, and x and z. */
  oneOf: z.tuple([z.array(z.string()).min(1), z.number(), z.number()]).optional(),
  /** It is only there when each of these groups picked it. */
  picks: z.array(pickSchema).min(1).optional(),
});

/** By marker id. A marker that is left out is not known in a save. */
const markerLinksSchema = z.record(z.string(), z.array(savedObjectSchema).min(1));

/** What connects the markers of a region with a player's save. Made by the export, like the markers. */
export const saveLinksSchema = z.strictObject({
  /** The game's name of the region. */
  scene: z.string().min(1),
  markers: markerLinksSchema,
  /**
   * By the id of an interior: the huts, caves and vehicles that are built into the region. Each has an interior of its
   * own. Buildings behind a loading screen are other scenes of the game, and not in here.
   */
  interiors: z.record(z.string(), markerLinksSchema).default({}),
  /** The item's name in the game's files -> what players call it. */
  itemNames: z.record(z.string(), z.string()),
});

export type SaveLinks = z.infer<typeof saveLinksSchema>;
export type MarkerLinks = SaveLinks['markers'];
export type SavedObject = z.infer<typeof savedObjectSchema>;
