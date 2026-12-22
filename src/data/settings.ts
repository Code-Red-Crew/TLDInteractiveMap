import * as z from 'zod';
import { IconSize } from '../enums/IconSize';
import { MapBrightness } from '../enums/MapBrightness';

/** How the player wants the map to look. A value that cannot be read gets its default. */
export const settingsSchema = z.object({
  iconSize: z.enum(IconSize).catch(IconSize.Medium),
  mapBrightness: z.enum(MapBrightness).catch(MapBrightness.Normal),
  showPlaceNames: z.boolean().catch(true),
  showPaperGrain: z.boolean().catch(true),
  /** Only for larger screens. On small ones the sidebar is a panel that starts closed. */
  isSidebarHidden: z.boolean().catch(false),
});

export type Settings = Readonly<z.infer<typeof settingsSchema>>;
