import { SUMMARY_TYPES } from '../constants/markers';
import type { Marker, Place } from '../data/schema';
import { text } from '../text_resources';
import { namesBehind, type RegionExit } from './connections';
import { countTypes } from './markers';

/** What the text about a region says besides its description: what is there, the places, and where its exits lead. */
export function mapDetails(
  { exits }: { exits: readonly RegionExit[] },
  { markers, places }: { markers: readonly Pick<Marker, 'type'>[]; places: readonly Place[] },
): string[] {
  const types = countTypes(markers, SUMMARY_TYPES).map(({ type, count }) => ({
    name: text.types[type],
    count,
  }));
  const placeNames = places.map(({ name }) => name);
  const neighbours = namesBehind(exits);
  return [
    ...(types.length > 0 ? [text.pages.contents(types)] : []),
    ...(placeNames.length > 0 ? [text.pages.places(placeNames)] : []),
    ...(neighbours.length > 0 ? [text.pages.exits(neighbours)] : []),
  ];
}
