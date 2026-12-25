import * as z from 'zod';
import { FactKind } from '../enums/FactKind';
import { MarkerNote } from '../enums/MarkerNote';
import { SurvivalMode } from '../enums/SurvivalMode';

const count = z.number().int().min(1);
const modes = z.array(z.enum(SurvivalMode)).min(1);
/** The lowest and the highest number. */
const range = z.tuple([z.number().nonnegative(), z.number().nonnegative()]);

const itemSchema = z.strictObject({
  name: z.string().min(1),
  /** Left out when it is one. */
  count: count.optional(),
  /** Only in these. Left out when it is in all that the marker is in. */
  modes: modes.optional(),
});
const items = z.array(itemSchema).min(1);

/** What the game does in some of the modes. */
const modeCount = z.strictObject({ count, modes });

const simpleFactSchema = z.discriminatedUnion('kind', [
  z.strictObject({ kind: z.literal(FactKind.Note), note: z.enum(MarkerNote) }),
  /** When the player breaks it down. */
  z.strictObject({
    kind: z.literal(FactKind.Gives),
    items,
    needsTool: z.literal(true).optional(),
  }),
  /** The game puts `count` of the items there. */
  z.strictObject({ kind: z.literal(FactKind.SomeOf), count: range, items }),
  /** What is in a container for certain, in all modes or only in some. */
  z.strictObject({ kind: z.literal(FactKind.Holds), items, modes: modes.optional() }),
  /** Things that lie around a spot (`radius`) or along a line (`length`), in metres. */
  z.strictObject({
    kind: z.literal(FactKind.Scatter),
    count: range,
    radius: z.number().nonnegative().optional(),
    length: z.number().nonnegative().optional(),
    /** Until they are back after the player took them. Left out when they do not come back. */
    days: range.optional(),
  }),
  /** The marker stands for several spots like the one described before. */
  z.strictObject({ kind: z.literal(FactKind.Spots), count }),
  /** Several of the same thing lie there. */
  z.strictObject({ kind: z.literal(FactKind.Pile), count, upTo: z.literal(true).optional() }),
  /** Animals appear within `radius` metres, or on the spot. */
  z.strictObject({
    kind: z.literal(FactKind.Animals),
    radius: z.number().positive().optional(),
    /** The most at one time. */
    most: z.array(modeCount).min(1),
  }),
  /** Of a cougar: the days until the first one can come and until it surely does. */
  z.strictObject({
    kind: z.literal(FactKind.Territory),
    level: z.number().int().optional(),
    days: z.record(z.enum(SurvivalMode), range),
  }),
  /** After a blizzard, the sea leaves rarer things for this long. */
  z.strictObject({ kind: z.literal(FactKind.Storm), hours: z.number().positive() }),
  /** It is broken, and needs these. */
  z.strictObject({ kind: z.literal(FactKind.Repair), items }),
  /** A cliff that is climbed without a rope, with its height in metres. */
  z.strictObject({
    kind: z.literal(FactKind.Climb),
    height: z.number().int().positive().optional(),
  }),
  /** Prepper caches whose insides the game shuffles: how many of them hold anything. */
  z.strictObject({
    kind: z.literal(FactKind.Caches),
    counts: z
      .array(z.strictObject({ of: count, stocked: count, rifles: count.optional(), modes }))
      .min(1),
  }),
  /** One of `count` outdoor spots where a new game can start. */
  z.strictObject({ kind: z.literal(FactKind.Start), counts: z.array(modeCount).min(1) }),
]);

/** What the map tells about a marker. `text.facts` has the words for it. */
export const factSchema = z.union([
  simpleFactSchema,
  /** About one of several things that share the marker. */
  z.strictObject({
    kind: z.literal(FactKind.Part),
    name: z.string().min(1),
    facts: z.array(simpleFactSchema).min(1),
  }),
]);

export type Fact = z.infer<typeof factSchema>;
export type FactOf<K extends FactKind> = Extract<Fact, { kind: K }>;
export type FactItem = z.infer<typeof itemSchema>;
