import { ITEM_REACH_METRES, SAME_SPOT_METRES } from '../constants/gameSave';
import type { SavedObject, SaveLinks } from '../data/saveLinksSchema';
import type { Marker } from '../data/schema';
import { SpotState } from '../enums/SpotState';
import type { SurvivalMode } from '../enums/SurvivalMode';
import type { SavedSpot } from '../types/gameSave';
import type { SavedPosition, SavedScene } from './gameSave';
import { isInMode } from './markers';

const isNear = (a: SavedPosition, b: SavedPosition, metres: number) =>
  a.name === b.name && Math.hypot(a.x - b.x, a.z - b.z) <= metres;

const firstOf = <T>(ids: readonly string[], values: ReadonlyMap<string, T>): T | undefined => {
  const id = ids.find((one) => values.has(one));
  return id === undefined ? undefined : values.get(id);
};

/**
 * What the save says about one object. Undefined when it says nothing.
 *
 * The game does not save a container that its chance left out. One that is always there and still missing is not known:
 * the save can be older than the container.
 */
function savedObject(
  { container, item, picks }: SavedObject,
  saved: SavedScene,
  hasChance: boolean,
) {
  const picked = picks?.map((pick) =>
    firstOf(pick.group, saved.picks)?.some((one) => isNear(one, pick, SAME_SPOT_METRES)),
  );
  if (picked?.includes(false)) return { state: SpotState.LeftOut };

  if (container) {
    const found = firstOf(container, saved.containers);
    if (!found) return hasChance ? { state: SpotState.LeftOut } : undefined;
    return { ...found, state: found.isActive ? SpotState.Here : SpotState.LeftOut };
  }
  if (item) {
    const [name, x, z] = item;
    const isThere = saved.items.some((one) => isNear(one, { name, x, z }, ITEM_REACH_METRES));
    return { state: isThere ? SpotState.Here : SpotState.Gone };
  }
  if (!picked?.every((isPicked) => isPicked)) return undefined;
  return { state: hasChance ? SpotState.Possible : SpotState.Here };
}

/** What the save says about a marker that stands for these objects. Undefined when it does not say enough. */
function savedSpot(
  objects: readonly SavedObject[],
  saved: SavedScene,
  hasChance: boolean,
): SavedSpot | undefined {
  const known = objects.map((object) => savedObject(object, saved, hasChance));
  const here = known.filter((one) => one?.state === SpotState.Here);
  if (here.length > 0) {
    const containers = here.flatMap((one) => (one && 'items' in one ? [one] : []));
    return {
      state: SpotState.Here,
      ...(containers.length > 0 && {
        contents: {
          items: containers.flatMap(({ items }) => items),
          isSearched: containers.every(({ isSearched }) => isSearched),
        },
      }),
    };
  }
  if (known.some((one) => one?.state === SpotState.Possible)) return { state: SpotState.Possible };
  if (known.includes(undefined)) return undefined;
  const isGone = known.some((one) => one?.state === SpotState.Gone);
  return { state: isGone ? SpotState.Gone : SpotState.LeftOut };
}

/** Whether the marker can be missing by chance in the mode. Some always are there in the harder ones. */
const hasChanceIn = ({ chance }: Marker, mode: SurvivalMode | undefined) =>
  typeof chance === 'object' && mode ? (chance[mode] ?? 100) < 100 : chance !== undefined;

/** Whether the save says that it is not there. */
export const isMissing = (spot: SavedSpot | undefined) =>
  spot?.state === SpotState.LeftOut || spot?.state === SpotState.Gone;

/** What the save says about each marker that it knows, by marker id. */
export function savedSpots(
  markers: readonly Marker[],
  links: SaveLinks,
  saved: SavedScene,
  mode: SurvivalMode | undefined,
): ReadonlyMap<string, SavedSpot> {
  return new Map(
    markers.flatMap((marker): [string, SavedSpot][] => {
      if (mode && !isInMode(marker, mode)) return [[marker.id, { state: SpotState.LeftOut }]];
      const objects = links.markers[marker.id];
      const spot = objects && savedSpot(objects, saved, hasChanceIn(marker, mode));
      return spot ? [[marker.id, spot]] : [];
    }),
  );
}

/** The marker as it is in the player's run: what is there for certain has no chances any more. */
export function markerInRun(marker: Marker, spot: SavedSpot | undefined): Marker {
  if (spot?.state === SpotState.Possible) return { ...marker, random: undefined };
  if (spot?.state !== SpotState.Here) return marker;
  const loot = spot.contents ? undefined : marker.loot;
  return { ...marker, random: undefined, chance: undefined, loot };
}
