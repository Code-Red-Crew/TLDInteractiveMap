import * as z from 'zod';
import { MOVED_VERSION } from '../constants/move';
import { progressSchema } from './progress';
import { settingsSchema } from './settings';

/** What a player had saved at the old address of the site. */
export const movedDataSchema = z.object({
  version: z.literal(MOVED_VERSION),
  progress: progressSchema.optional(),
  settings: settingsSchema.optional(),
  isWelcomeSeen: z.boolean().default(false),
  /** There were saves of the game too. They are too large for an address. */
  hasSave: z.boolean().default(false),
});

export type MovedData = Readonly<z.infer<typeof movedDataSchema>>;
