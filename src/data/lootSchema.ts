import * as z from 'zod';
import { Expansion } from '../enums/Expansion';
import { SurvivalMode } from '../enums/SurvivalMode';
import { idSchema } from './schema';

const percent = z.number().min(0.1).max(100);

/** Percent chance: one number, or one for each mode that has it. A mode left out does not have it. */
const lootChanceSchema = z.union([percent, z.partialRecord(z.enum(SurvivalMode), percent)]);

const lootListSchema = z.strictObject({
  /** The chances count the items of this expansion, which every player of its regions has. */
  expansion: z.enum(Expansion).optional(),
  /** Chance that none of the items is there. Left out when at least one always is. */
  empty: lootChanceSchema.optional(),
  /** Each with the chance that at least one is there. The likeliest first. */
  items: z.array(z.strictObject({ name: z.string().min(1), chance: lootChanceSchema })).min(1),
});

/**
 * What containers can hold by chance. Markers name their list, and many share one. Made by a script from the
 * game's files; do not edit the JSON by hand.
 */
export const lootListsSchema = z.record(idSchema, lootListSchema);

export type LootChance = z.infer<typeof lootChanceSchema>;
export type LootList = z.infer<typeof lootListSchema>;
export type LootLists = z.infer<typeof lootListsSchema>;
