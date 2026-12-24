import { ITEM_REACH_METRES, SAME_SPOT_METRES } from '../constants/gameSave';
import type { Interior } from '../data/interiorSchema';
import type { MarkerLinks, SavedObject } from '../data/saveLinksSchema';
import type { Marker } from '../data/schema';
import { SpotState } from '../enums/SpotState';
import type { SurvivalMode } from '../enums/SurvivalMode';
import type { SavedRegion, SavedSpot, SavedSpots } from '../types/gameSave';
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
  { container, item, oneOf, picks }: SavedObject,
  saved: SavedScene,
  hasChance: boolean,
): SavedSpot | undefined {
  const picked = picks?.map((pick) =>
    firstOf(pick.group, saved.picks)?.some((one) => isNear(one, pick, SAME_SPOT_METRES)),
  );
  if (picked?.includes(false)) return { state: SpotState.LeftOut };

  if (container) {
    const found = firstOf(container, saved.containers);
    if (!found) return hasChance ? { state: SpotState.LeftOut } : undefined;
    const { isActive, ...contents } = found;
    return isActive ? { state: SpotState.Here, contents } : { state: SpotState.LeftOut };
  }
  if (item) {
    const [name, x, z] = item;
    const isThere = saved.items.some((one) => isNear(one, { name, x, z }, ITEM_REACH_METRES));
    return { state: isThere ? SpotState.Here : SpotState.Gone };
  }
  if (oneOf) {
    const [names, x, z] = oneOf;
    const items = saved.items
      .filter((one) => names.some((name) => isNear(one, { name, x, z }, ITEM_REACH_METRES)))
      .map(({ name }) => name);
    return items.length > 0 ? { state: SpotState.Here, items } : { state: SpotState.Gone };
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
    const containers = here.flatMap((one) => one?.contents ?? []);
    const items = here.flatMap((one) => one?.items ?? []);
    return {
      state: SpotState.Here,
      ...(items.length > 0 && { items }),
      ...(containers.length > 0 && {
        contents: {
          items: containers.flatMap((one) => one.items),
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
  links: MarkerLinks,
  saved: SavedScene,
  mode: SurvivalMode | undefined,
): SavedSpots {
  return new Map(
    markers.flatMap((marker): [string, SavedSpot][] => {
      if (mode && !isInMode(marker, mode)) return [[marker.id, { state: SpotState.LeftOut }]];
      const objects = links[marker.id];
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
  // The text only said what could lie there.
  const description = spot.items ? undefined : marker.description;
  return { ...marker, description, random: undefined, chance: undefined, loot };
}

/** The markers as they are in the player's run. With `hideMissing` without those that are not there. */
export const markersInRun = (
  markers: readonly Marker[],
  spots: SavedSpots | undefined,
  hideMissing: boolean,
): Marker[] =>
  markers
    .filter(({ id }) => !(hideMissing && isMissing(spots?.get(id))))
    .map((marker) => markerInRun(marker, spots?.get(marker.id)));

/** The interiors with the markers as they are in the player's run; see `markersInRun`. */
export function interiorsInRun(
  interiors: ReadonlyMap<string, Interior>,
  indoors: SavedRegion['indoors'] | undefined,
  hideMissing: boolean,
): ReadonlyMap<string, Interior> {
  if (!indoors) return interiors;
  return new Map(
    [...interiors].map(([id, interior]) => {
      const spots = indoors.get(id);
      const floors = interior.floors.map((floor) => ({
        ...floor,
        markers: markersInRun(floor.markers, spots, hideMissing),
      }));
      return [id, spots ? { ...interior, floors } : interior];
    }),
  );
}
