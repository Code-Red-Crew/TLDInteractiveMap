import * as z from 'zod';
import { IconSize } from '../enums/IconSize';

/** How the player wants the map to look. A value that cannot be read gets its default. */
export const settingsSchema = z.object({
  iconSize: z.enum(IconSize).catch(IconSize.Medium),
  /** Only for larger screens. On small ones the sidebar is a panel that starts closed. */
  isSidebarHidden: z.boolean().catch(false),
});

export type Settings = Readonly<z.infer<typeof settingsSchema>>;
