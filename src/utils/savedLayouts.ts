import type { SavedBuilding, SaveLinks } from '../data/saveLinksSchema';
import type { Marker } from '../data/schema';
import type { GameSave } from '../types/gameSave';

/** The inside that a building with `layouts` has in the player's run. */
export interface SavedLayout {
  /** What the layout is called. */
  name: string;
  /** Its interior. */
  interior: string;
  building: SavedBuilding;
}

/** By marker id. Also of regions that the player was never in: the game decides it when the run starts. */
export type SavedLayouts = ReadonlyMap<string, SavedLayout>;

/** Which inside each building with `layouts` got. Older saves do not say it, and then it is left out. */
export function savedLayouts(
  markers: readonly Marker[],
  { insides }: Pick<GameSave, 'insides'>,
  { shuffled }: Pick<SaveLinks, 'shuffled'>,
): SavedLayouts {
  return new Map(
    markers.flatMap(({ id, layouts }): [string, SavedLayout][] => {
      const links = shuffled[id];
      const scene = links && insides.get(links.id);
      const interior = scene === undefined ? undefined : links?.interiors[scene];
      const layout = layouts?.find((one) => one.interior === interior);
      if (!links || scene === undefined || !layout) return [];
      const building = { scene, doors: links.doors };
      return [[id, { name: layout.name, interior: layout.interior, building }]];
    }),
  );
}

/** The markers with the inside that they really have. Their text is about every run, so it goes. */
export const withSavedLayouts = (markers: readonly Marker[], known: SavedLayouts): Marker[] =>
  markers.map((marker) => {
    const layout = known.get(marker.id);
    return layout
      ? { ...marker, interior: layout.interior, layouts: undefined, description: undefined }
      : marker;
  });
