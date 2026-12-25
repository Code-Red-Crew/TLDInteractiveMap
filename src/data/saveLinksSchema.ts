import * as z from 'zod';

/** Ids that one object can have in a save. */
const idsSchema = z.array(z.string()).min(1);

/** One of the things that a random group of the game picks from. */
const pickSchema = z.strictObject({
  group: idsSchema,
  name: z.string(),
  x: z.number(),
  z: z.number(),
});

/** An object of the game that a marker stands for, as a save refers to it. */
const savedObjectSchema = z.strictObject({
  container: idsSchema.optional(),
  plant: idsSchema.optional(),
  /** An animal that can be harvested. */
  carcass: idsSchema.optional(),
  /** Something to break down, such as a limb or a chair. */
  breakDown: idsSchema.optional(),
  /** A place where the game scatters things, such as sticks and stones. */
  scatter: idsSchema.optional(),
  /** The item's name in the game's files, and where it lies, in metres (x and z). */
  item: z.tuple([z.string(), z.number(), z.number()]).optional(),
  /** A spot where the game puts some of these items: their names, and x and z. */
  oneOf: z.tuple([z.array(z.string()).min(1), z.number(), z.number()]).optional(),
  /** For things in one of the scenes `behind` the entrance of a building: which. */
  scene: z.string().min(1).optional(),
  /** It is only there when each of these groups picked it. */
  picks: z.array(pickSchema).min(1).optional(),
});

const buildingSchema = z.strictObject({
  scene: z.string().min(1),
  /** Ids of its doors in the region. */
  doors: z.array(z.string()),
  /** Its other scenes, such as a basement. */
  behind: z.array(z.string().min(1)).optional(),
});

/** A building that has another inside in each run. */
const shuffledSchema = z.strictObject({
  /** What a save calls it where it says which inside it got. */
  id: z.string().min(1),
  /** Ids of its doors in the region. */
  doors: z.array(z.string()),
  /** The scene of each inside that it can have -> the id of its interior. */
  interiors: z.record(z.string(), z.string().min(1)),
});

/** By marker id. A marker that is left out is not known in a save. */
const markerLinksSchema = z.record(z.string(), z.array(savedObjectSchema).min(1));

/** What connects the markers of a region with a player's save: the files in `saveLinks`, made by the export. */
export const saveLinksFileSchema = z.strictObject({
  /** The game's name of the region. */
  scene: z.string().min(1),
  /** Where the map lies in the scene: its left and top edge in metres (x and z), and its scale. */
  map: z.strictObject({ left: z.number(), top: z.number(), pixelsPerMetre: z.number().positive() }),
  markers: markerLinksSchema,
  /**
   * By marker id: the buildings and caves behind a loading screen. They are scenes of their own, which a save only has
   * once the player was inside.
   */
  buildings: z.record(z.string(), buildingSchema).default({}),
  /** By marker id: the buildings with `layouts`. */
  shuffled: z.record(z.string(), shuffledSchema).default({}),
  /**
   * By the id of an interior. Those of no building in `buildings` or `shuffled` are part of the region's own scene.
   */
  interiors: z.record(z.string(), markerLinksSchema).default({}),
});

/** Those of one region as the site loads them. */
export const saveLinksSchema = saveLinksFileSchema.extend({
  /** The item's name in the game's files -> what players call it. */
  itemNames: z.record(z.string(), z.string()),
});

export type SaveLinks = z.infer<typeof saveLinksSchema>;
export type SavedBuilding = SaveLinks['buildings'][string];
export type ShuffledBuilding = SaveLinks['shuffled'][string];
export type SavedMap = SaveLinks['map'];
export type MarkerLinks = SaveLinks['markers'];
export type SavedObject = z.infer<typeof savedObjectSchema>;
