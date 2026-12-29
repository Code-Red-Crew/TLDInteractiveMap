import * as z from 'zod';
import { HIDDEN_INDOORS } from '../constants/interiors';
import { IconSize } from '../enums/IconSize';
import { Locale } from '../enums/Locale';
import { MapBrightness } from '../enums/MapBrightness';
import { MarkerType } from '../enums/MarkerType';
import { SidebarSection } from '../enums/SidebarSection';
import { WallView } from '../enums/WallView';

/** A list of the enum's values. Those that this version of the site does not know are left out. */
const knownValues = <T extends Record<string, string>>(values: T) => {
  const value = z.enum(values);
  return z
    .array(z.unknown())
    .transform((list) => list.flatMap((one) => value.safeParse(one).data ?? []))
    .catch([]);
};
const markerTypes = knownValues(MarkerType);

/** How the player wants the map to look. A value that cannot be read gets its default. */
export const settingsSchema = z.object({
  /** Left out until the player chooses one: then the site follows the browser. */
  locale: z.enum(Locale).optional().catch(undefined),
  iconSize: z.enum(IconSize).catch(IconSize.Medium),
  mapBrightness: z.enum(MapBrightness).catch(MapBrightness.Normal),
  showPlaceNames: z.boolean().catch(true),
  showPaperGrain: z.boolean().catch(true),
  showHeights: z.boolean().catch(true),
  groupMarkers: z.boolean().catch(true),
  /** Maps, and the rooms of buildings, in 3D where they have that. */
  is3D: z.boolean().catch(false),
  /** On the 3D map: they are high, and hide some of what is among them. */
  showTrees: z.boolean().catch(true),
  /** Of the rooms in 3D. */
  walls: z.enum(WallView).catch(WallView.Auto),
  /** How to move the 3D map, until the player closes it. */
  showTerrainHint: z.boolean().catch(true),
  /** Only for larger screens. On small ones the sidebar is a panel that starts closed. */
  isSidebarHidden: z.boolean().catch(false),
  /** Parts of the sidebar that the player folded. What they do goes on as it was. */
  foldedSections: knownValues(SidebarSection),
  /** Parts that start folded on this device, and that the player opened. */
  openedSections: knownValues(SidebarSection),
  /**
   * What the legend hides, on the map and inside buildings: types hidden to make room on the map are still
   * wanted inside. Saved as what is hidden, so a type that is added later shows.
   */
  hiddenTypes: z
    .object({ outdoor: markerTypes, indoor: markerTypes })
    .catch({ outdoor: [], indoor: [...HIDDEN_INDOORS] }),
  hideFound: z.boolean().catch(false),
  showRandom: z.boolean().catch(true),
  /** With a save of the game: leave out what is not there in it. */
  hideMissing: z.boolean().catch(true),
  /** With a save of the game: mark the containers with nothing in them. */
  markEmpty: z.boolean().catch(false),
  /** What only players with Far Territory have in the regions of the base game. */
  showExpansion: z.boolean().catch(true),
  /** The same for Iron Road. */
  showIronRoad: z.boolean().catch(true),
});

export type Settings = Readonly<z.infer<typeof settingsSchema>>;
