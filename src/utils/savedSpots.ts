import { ITEM_REACH_METRES, SAME_SPOT_METRES } from '../constants/gameSave';
import type { Interior } from '../data/interiorSchema';
import type { MarkerLinks, SavedObject } from '../data/saveLinksSchema';
import type { Marker } from '../data/schema';
import type { IndexedMarker } from '../data/searchIndex';
import { MarkerType } from '../enums/MarkerType';
import { SpotState } from '../enums/SpotState';
import type { SurvivalMode } from '../enums/SurvivalMode';
import type { SavedRegion, SavedSpot, SavedSpots } from '../types/gameSave';
import type { SavedPosition, SavedScene } from './gameSave';
import { indoorId, interiorOfBuilding } from './interiors';
import { isInMode } from './markers';

const isNear = (a: SavedPosition, b: SavedPosition, metres: number) =>
  a.name === b.name && Math.hypot(a.x - b.x, a.z - b.z) <= metres;

export const firstOf = <T>(
  ids: readonly string[],
  values: ReadonlyMap<string, T>,
): T | undefined => {
  const id = ids.find((one) => values.has(one));
  return id === undefined ? undefined : values.get(id);
};

interface MarkerFacts {
  /** It can be missing by chance in this run. */
  hasChance: boolean;
  /** Its containers are in the save whenever they are there. */
  isAlwaysSaved: boolean;
}

/**
 * What the save says about one object. Undefined when it says nothing.
 *
 * The game does not save a container that is not there: its chance left it out, or it is only for players who cheated
 * death.
 */
export function savedObject(
  { scene, container, item, oneOf, plant, breakDown, scatter, carcass, picks }: SavedObject,
  building: SavedScene,
  { hasChance, isAlwaysSaved }: MarkerFacts = { hasChance: false, isAlwaysSaved: false },
): SavedSpot | undefined {
  const saved = scene === undefined ? building : building.behind?.get(scene);
  if (!saved) return undefined;
  const picked = picks?.map((pick) =>
    firstOf(pick.group, saved.picks)?.some((one) => isNear(one, pick, SAME_SPOT_METRES)),
  );
  if (picked?.includes(false)) return { state: SpotState.LeftOut };

  const listed = container ?? plant ?? breakDown ?? scatter ?? carcass;
  const known = listed && firstOf(listed, saved.objects);
  if (container) {
    if (known && known !== SpotState.Here) return { state: known };
    const found = firstOf(container, saved.containers);
    if (!found) return hasChance || isAlwaysSaved ? { state: SpotState.LeftOut } : undefined;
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
  // A carcass that the save does not have was used up, or its chance left it out.
  if (known ?? carcass) return { state: known ?? SpotState.Gone };
  if (listed) return undefined;
  if (!picked?.every((isPicked) => isPicked)) return undefined;
  return { state: hasChance ? SpotState.Possible : SpotState.Here };
}

/** What the save says about a marker that stands for these objects. Undefined when it does not say enough. */
function savedSpot(
  objects: readonly SavedObject[],
  saved: SavedScene,
  facts: MarkerFacts,
): SavedSpot | undefined {
  const known = objects.map((object) => savedObject(object, saved, facts));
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

/** Not known of what expansions add: no save with it was seen yet. */
const isAlwaysSaved = ({ type, expansion }: Marker) =>
  type !== MarkerType.SupplyCache && !expansion;

/** Whether the save says that it is not there. */
export const isMissing = (spot: SavedSpot | undefined) =>
  spot?.state === SpotState.LeftOut || spot?.state === SpotState.Gone;

/** What the save says about each marker that it knows, by marker id. `itemNames` is what players call the items. */
export function savedSpots(
  markers: readonly Marker[],
  links: MarkerLinks,
  saved: SavedScene,
  mode: SurvivalMode | undefined,
  itemNames: Readonly<Record<string, string>> = {},
): SavedSpots {
  const named = (items: readonly string[]) => items.map((item) => itemNames[item] ?? item);
  return new Map(
    markers.flatMap((marker): [string, SavedSpot][] => {
      if (mode && !isInMode(marker, mode)) return [[marker.id, { state: SpotState.LeftOut }]];
      const objects = links[marker.id];
      const spot =
        objects &&
        savedSpot(objects, saved, {
          hasChance: hasChanceIn(marker, mode),
          isAlwaysSaved: isAlwaysSaved(marker),
        });
      if (!spot) return [];
      const { items, contents } = spot;
      return [
        [
          marker.id,
          {
            ...spot,
            ...(items && { items: named(items) }),
            ...(contents && { contents: { ...contents, items: named(contents.items) } }),
          },
        ],
      ];
    }),
  );
}

/** What a container holds for certain. It is always the last part of the text. */
const fixedContents = / ?Always holds: .*$/;

/** The marker as it is in the player's run: what is there for certain has no chances any more. */
export function markerInRun(
  marker: Marker,
  spot: SavedSpot | undefined,
): Marker & Pick<IndexedMarker, 'holds'> {
  if (spot?.state === SpotState.Possible) return { ...marker, random: undefined };
  if (spot?.state !== SpotState.Here) return marker;
  const loot = spot.contents ? undefined : marker.loot;
  // What the text says about the items is for every run, and the save knows better.
  const rest = spot.items ? '' : marker.description;
  const description = (spot.contents ? rest?.replace(fixedContents, '') : rest) || undefined;
  const there = spot.items ?? spot.contents?.items;
  const holds = there && [...new Set(there)];
  return { ...marker, description, random: undefined, chance: undefined, loot, holds };
}

/**
 * The markers as they are in the player's run. With `hideMissing` without those that are not there, except what the player
 * found: that was there, and they took it.
 */
export const markersInRun = (
  markers: readonly Marker[],
  spots: SavedSpots | undefined,
  hideMissing: boolean,
  isFound: (markerId: string) => boolean = () => false,
): Marker[] =>
  markers
    .filter(({ id }) => {
      const spot = spots?.get(id);
      const wasTaken = spot?.state === SpotState.Gone && isFound(id);
      return !hideMissing || !isMissing(spot) || wasTaken;
    })
    .map((marker) => markerInRun(marker, spots?.get(marker.id)));

interface RegionContents {
  markers: readonly Marker[];
  interiors: ReadonlyMap<string, Interior>;
}

/**
 * The region and its buildings as they are in the player's run; see `markersInRun`. Buildings that share an interior can
 * hold different things, so each that the save knows gets an interior of its own.
 */
export function regionInRun(
  { markers, interiors }: RegionContents,
  saved: SavedRegion | undefined,
  hideMissing: boolean,
  foundIds: ReadonlySet<string> = new Set(),
): RegionContents {
  if (!saved) return { markers, interiors };
  const own = new Map(interiors);
  const outdoors = markersInRun(markers, saved.spots, hideMissing, (id) =>
    foundIds.has(id),
  ).flatMap((marker) => {
    const scattered = saved.scattered.get(marker.id);
    if (!scattered) return [marker];
    return scattered.isAll ? scattered.pieces : [marker, ...scattered.pieces];
  });
  const inRun = outdoors.map((marker) => {
    const spots = saved.indoors.get(marker.id);
    const interior = marker.interior === undefined ? undefined : interiors.get(marker.interior);
    if (!spots || !interior) return marker;
    const ownId = interiorOfBuilding(interior.id, marker.id);
    const floors = interior.floors.map((floor) => ({
      ...floor,
      markers: markersInRun(floor.markers, spots, hideMissing, (id) =>
        foundIds.has(indoorId(marker.id, id)),
      ),
    }));
    own.set(ownId, { ...interior, floors });
    return { ...marker, interior: ownId };
  });
  return { markers: inRun, interiors: own };
}

/** Ids of the containers that are there with nothing in them, on the map and in buildings. */
export function emptyContainers({ spots, indoors }: SavedRegion): ReadonlySet<string> {
  const emptyIn = (known: SavedSpots) =>
    [...known].filter(([, { contents }]) => contents?.items.length === 0).map(([id]) => id);
  return new Set([
    ...emptyIn(spots),
    ...[...indoors].flatMap(([building, known]) =>
      emptyIn(known).map((id) => indoorId(building, id)),
    ),
  ]);
}
