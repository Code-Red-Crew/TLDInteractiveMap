import { TYPE_GROUPS } from '../constants/markers';
import { BEST_CONTAINERS, MAX_SEARCH_RESULTS, NAME_RANKS } from '../constants/search';
import type { IndexedInterior, IndexedLoot, IndexedRegion } from '../data/searchIndex';
import type { Place } from '../data/schema';
import { SearchResultKind } from '../enums/SearchResultKind';
import { text } from '../text_resources';
import type { ModeFilter } from '../types/filters';
import { containersInMode, possibleLoot } from './containers';
import { factText } from './factText';
import { foldText } from './foldText';
import type { LootRow } from './lootChances';
import { mayBeMissing } from './markers';
import type { OwnedExpansions } from './ownedExpansions';
import { placedId, placedMarkers, type PlacedMarker } from './placedMarkers';

interface MarkerResult extends PlacedMarker {
  kind: SearchResultKind.Marker;
  region: IndexedRegion;
}

interface PlaceResult {
  kind: SearchResultKind.Place;
  region: IndexedRegion;
  place: Place;
}

interface ItemResult {
  kind: SearchResultKind.Item;
  /** The region to show the containers in. */
  region: IndexedRegion;
  item: string;
  /** How many containers there can hold it. */
  containerCount: number;
}

interface ContainerResult extends PlacedMarker {
  kind: SearchResultKind.Container;
  region: IndexedRegion;
  /** What it can hold that fits the query, with the chance of it. */
  item: LootRow;
}

export type SearchResult = MarkerResult | PlaceResult | ItemResult | ContainerResult;

export interface Searchable {
  regions: readonly IndexedRegion[];
  interiors: ReadonlyMap<string, IndexedInterior>;
  loot: IndexedLoot;
}

interface SearchOptions {
  /** The player's difficulty: containers and chances are those that it has. */
  mode: ModeFilter;
  /** Also find what only these expansions have. */
  owned: OwnedExpansions;
  openRegionId: string;
}

/** Unique among the results. A marker has the same id as when it is found as a container. */
export function resultId(result: SearchResult): string {
  const { region } = result;
  switch (result.kind) {
    case SearchResultKind.Place:
      return `${result.kind}/${region.id}/${result.place.x}/${result.place.y}`;
    case SearchResultKind.Item:
      return `${result.kind}/${result.item}`;
    default:
      return `${region.id}/${placedId(result)}`;
  }
}

/** How well the query fits a name, best first. Undefined when something else than the name matched. */
function rankOf(name: string, query: string, words: readonly string[]): number | undefined {
  const fits = [
    name === query,
    name.startsWith(query),
    // At the start of a later word: "rifle" in "Hunting Rifle".
    name.includes(` ${query}`),
    words.every((word) => name.includes(word)),
  ];
  const rank = fits.indexOf(true);
  return rank === -1 ? undefined : rank;
}

/** A container with what it can hold that has at least one word of the query in its name. */
interface FittingContainer extends PlacedMarker {
  region: IndexedRegion;
  items: readonly FittingItem[];
}

interface FittingItem extends LootRow {
  /** Its name for comparing. */
  folded: string;
}

/** The containers that can hold something that at least a part of the query names. */
function fittingContainers(
  placed: ReadonlyMap<IndexedRegion, readonly PlacedMarker[]>,
  loot: IndexedLoot,
  mode: ModeFilter,
  words: readonly string[],
): FittingContainer[] {
  // Hundreds of containers share a few lists, so each list is read once.
  const read = new Map<string, readonly FittingItem[]>();
  const itemsOf = (container: PlacedMarker) => {
    const { loot: list, modes, holds } = container.marker;
    const key = holds ? holds.join('/') : [list, ...(modes ?? [])].join('/');
    const known = read.get(key);
    if (known) return known;
    const items = possibleLoot(container, loot, mode)
      .map((item) => ({ ...item, folded: foldText(item.name) }))
      .filter(({ folded }) => words.some((word) => folded.includes(word)))
      .sort((a, b) => b.max - a.max);
    read.set(key, items);
    return items;
  };
  return [...placed].flatMap(([region, markers]) =>
    containersInMode(markers, mode)
      .map((container) => ({ ...container, region, items: itemsOf(container) }))
      .filter(({ items }) => items.length > 0),
  );
}

/** Containers with something that fits the whole query, together with where they are. The likeliest come first. */
function findContainers(
  containers: readonly FittingContainer[],
  words: readonly string[],
): ContainerResult[] {
  return containers
    .flatMap(({ marker, inside, region, items }): ContainerResult[] => {
      const place = foldText([marker.name, inside?.building.name].join(' '));
      const best = items.find(({ folded }) =>
        words.every((word) => folded.includes(word) || place.includes(word)),
      );
      return best ? [{ kind: SearchResultKind.Container, marker, inside, region, item: best }] : [];
    })
    .sort(
      (a, b) =>
        // What is there for certain comes before what is likely.
        Number(b.marker.holds !== undefined) - Number(a.marker.holds !== undefined) ||
        b.item.max - a.item.max ||
        Number(mayBeMissing(a.marker)) - Number(mayBeMissing(b.marker)),
    );
}

/** Things to find in containers whose name fits, with the region to show them in. */
function findItems(
  containers: readonly FittingContainer[],
  words: readonly string[],
  openRegionId: string,
): ItemResult[] {
  const byItem = new Map<string, Map<IndexedRegion, number>>();
  for (const { region, items } of containers) {
    for (const { name, folded } of items) {
      if (!words.every((word) => folded.includes(word))) continue;
      const counts = byItem.get(name) ?? new Map<IndexedRegion, number>();
      byItem.set(name, counts.set(region, (counts.get(region) ?? 0) + 1));
    }
  }
  return [...byItem].flatMap(([item, counts]): ItemResult[] => {
    // The open region if it has any, otherwise the one with the most.
    const [best] = [...counts].sort(
      ([a, countA], [b, countB]) =>
        Number(b.id === openRegionId) - Number(a.id === openRegionId) || countB - countA,
    );
    if (!best) return [];
    const [region, containerCount] = best;
    return [{ kind: SearchResultKind.Item, region, item, containerCount }];
  });
}

/** Name of a result and everything else that it can be found by. */
function searchedText(result: MarkerResult | PlaceResult | ItemResult) {
  switch (result.kind) {
    case SearchResultKind.Place:
      return { name: result.place.name, others: [] };
    case SearchResultKind.Item:
      return { name: result.item, others: [] };
    case SearchResultKind.Marker: {
      const { marker, inside } = result;
      const { type, description, facts } = marker;
      return {
        name: marker.name,
        others: [
          text.types[type],
          text.groups[TYPE_GROUPS[type]],
          description,
          factText(facts),
          inside?.building.name,
        ],
      };
    }
  }
}

/**
 * Markers of all regions, outside and inside buildings, that contain every word of the query, also in the middle
 * of a word: in the name, type, group or description, or in the name of the building they are in. Also the names
 * of places, what containers can hold by chance, and those containers.
 *
 * Matching names come first. Among them, every different name comes before the second marker of any: otherwise a
 * common thing, such as rifle ammunition, would fill the list and hide the rifles and the best containers.
 */
export function searchMap(
  searchable: Searchable,
  query: string,
  options: SearchOptions,
): SearchResult[] {
  const folded = foldText(query).trim().replace(/\s+/g, ' ');
  if (!folded) return [];
  const words = folded.split(' ');
  const { regions, interiors, loot } = searchable;

  const placed = new Map(
    regions.map((region) => [region, placedMarkers(region.markers, interiors, options.owned)]),
  );
  const containers = fittingContainers(placed, loot, options.mode, words);
  const markers = [...placed].flatMap(([region, inRegion]) =>
    inRegion.map((one): MarkerResult => ({ kind: SearchResultKind.Marker, region, ...one })),
  );

  const found = [
    ...findItems(containers, words, options.openRegionId),
    ...regions.flatMap((region) =>
      region.places.map((place): PlaceResult => ({ kind: SearchResultKind.Place, region, place })),
    ),
    // Outside before inside, whatever the region.
    ...markers.filter(({ inside }) => !inside),
    ...markers.filter(({ inside }) => inside),
  ].flatMap((result) => {
    const { name, others } = searchedText(result);
    const searched = foldText([name, ...others].join(' '));
    if (!words.every((word) => searched.includes(word))) return [];
    const foldedName = foldText(name);
    return [{ result, name: foldedName, rank: rankOf(foldedName, folded, words) }];
  });
  found.sort((a, b) => (a.rank ?? NAME_RANKS) - (b.rank ?? NAME_RANKS));

  const timesSeen = new Map<string, number>();
  const ordered = found
    .map(({ result, name, rank }) => {
      const key = `${result.kind}/${name}`;
      const round = timesSeen.get(key) ?? 0;
      timesSeen.set(key, round + 1);
      return { result, round, isNamed: rank !== undefined };
    })
    .sort((a, b) => a.round - b.round);
  const resultsOf = (part: typeof ordered) => part.map(({ result }) => result);

  const holding = findContainers(containers, words);
  const results = [
    ...resultsOf(ordered.filter(({ isNamed, round }) => isNamed && round === 0)),
    ...holding.slice(0, BEST_CONTAINERS),
    ...resultsOf(ordered.filter(({ isNamed, round }) => isNamed && round > 0)),
    ...holding.slice(BEST_CONTAINERS),
    ...resultsOf(ordered.filter(({ isNamed }) => !isNamed)),
  ];
  // A container can be found by its own name or text as well as by what it holds.
  const seen = new Set<string>();
  return results
    .filter((result) => {
      const id = resultId(result);
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    })
    .slice(0, MAX_SEARCH_RESULTS);
}
