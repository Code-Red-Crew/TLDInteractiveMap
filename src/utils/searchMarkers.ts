import { MAX_SEARCH_RESULTS } from '../constants/search';
import type { Marker, Region } from '../data/schema';
import { text } from '../text_resources';
import { foldText } from './foldText';

interface SearchResult {
  region: Region;
  marker: Marker;
}

/**
 * Markers of all regions whose name and type together contain every word of the query.
 * Names that start with the query come first.
 */
export function searchMarkers(regions: readonly Region[], query: string): SearchResult[] {
  const folded = foldText(query).trim();
  if (!folded) return [];

  const words = folded.split(/\s+/);
  const startsWithQuery = ({ marker }: SearchResult) => foldText(marker.name).startsWith(folded);

  return regions
    .flatMap((region) => region.markers.map((marker) => ({ region, marker })))
    .filter(({ marker }) => {
      const searched = foldText(`${marker.name} ${text.types[marker.type]}`);
      return words.every((word) => searched.includes(word));
    })
    .sort((a, b) => Number(startsWithQuery(b)) - Number(startsWithQuery(a)))
    .slice(0, MAX_SEARCH_RESULTS);
}
