import { TYPE_GROUPS } from '../constants/markers';
import { MAX_SEARCH_RESULTS, NAME_RANKS } from '../constants/search';
import type { IndexedInterior, IndexedMarker, IndexedRegion } from '../data/searchIndex';
import { text } from '../text_resources';
import { foldText } from './foldText';

interface SearchResult {
  region: IndexedRegion;
  marker: IndexedMarker;
  /** Where the marker is, when it is inside a building. Its id is then the one in the interior's file. */
  inside?: { building: IndexedMarker; floorId: string };
}

function indoorResults(
  region: IndexedRegion,
  interiors: ReadonlyMap<string, IndexedInterior>,
): SearchResult[] {
  return region.markers.flatMap((building) => {
    const interior = building.interior === undefined ? undefined : interiors.get(building.interior);
    return (interior?.floors ?? []).flatMap(({ id: floorId, markers }) =>
      markers.map((marker) => ({ region, marker, inside: { building, floorId } })),
    );
  });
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

/**
 * Markers of all regions, outside and inside buildings, that contain every word of the query, also in the middle
 * of a word: in the name, type, group or description, or in the name of the building they are in.
 *
 * Matching names come first. Among them, every different name comes before the second marker of any: otherwise a
 * common thing, such as rifle ammunition, would fill the list and hide the rifles.
 */
export function searchMarkers(
  regions: readonly IndexedRegion[],
  interiors: ReadonlyMap<string, IndexedInterior>,
  query: string,
): SearchResult[] {
  const folded = foldText(query).trim().replace(/\s+/g, ' ');
  if (!folded) return [];
  const words = folded.split(' ');

  const found = [
    ...regions.flatMap((region) => region.markers.map((marker) => ({ region, marker }))),
    ...regions.flatMap((region) => indoorResults(region, interiors)),
  ].flatMap((result: SearchResult) => {
    const { marker, inside } = result;
    const searched = foldText(
      [
        marker.name,
        text.types[marker.type],
        text.groups[TYPE_GROUPS[marker.type]],
        marker.description,
        inside?.building.name,
      ].join(' '),
    );
    if (!words.every((word) => searched.includes(word))) return [];
    const name = foldText(marker.name);
    return [{ result, name, rank: rankOf(name, folded, words) }];
  });
  found.sort((a, b) => (a.rank ?? NAME_RANKS) - (b.rank ?? NAME_RANKS));

  const timesSeen = new Map<string, number>();
  return found
    .map(({ result, name, rank }) => {
      const round = timesSeen.get(name) ?? 0;
      timesSeen.set(name, round + 1);
      return { result, round, isNamed: rank !== undefined };
    })
    .sort((a, b) => Number(b.isNamed) - Number(a.isNamed) || a.round - b.round)
    .slice(0, MAX_SEARCH_RESULTS)
    .map(({ result }) => result);
}
