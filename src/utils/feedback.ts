import { FEEDBACK_FORM_URL, FEEDBACK_PLACE_FIELD } from '../constants/feedback';
import type { Marker } from '../data/schema';
import { idInInterior, layoutSpot, type Inside } from './interiors';
import { isOwnMarker } from './ownMarkers';
import { selectionSearch } from './selection';

export interface FeedbackPlace {
  /** From the smallest place to the region. */
  names: readonly string[];
  /** Query string that opens the place on the map. */
  search: string;
}

/** The place that the player has open. Their own markers are left out: they are private, and nobody else has them. */
export function feedbackPlace(
  region: { id: string; name: string },
  marker?: Marker,
  inside?: Inside,
): FeedbackPlace {
  if (inside) {
    const { building, layout, floor, item } = inside;
    return {
      names: [
        ...(item ? [item.name] : []),
        ...(layout ? [layout.name] : []),
        building.name,
        region.name,
      ],
      search: selectionSearch(region.id, building.id, {
        ...layoutSpot(inside),
        floorId: floor.id,
        itemId: item && idInInterior(item.id),
      }),
    };
  }
  if (marker && !isOwnMarker(marker)) {
    return { names: [marker.name, region.name], search: selectionSearch(region.id, marker.id) };
  }
  return { names: [region.name], search: selectionSearch(region.id) };
}

/** Address of the feedback form with the place filled in. `siteUrl` is the site's address without a query string. */
export function feedbackFormLink({ names, search }: FeedbackPlace, siteUrl: string): string {
  const link = new URL(FEEDBACK_FORM_URL);
  link.searchParams.set(FEEDBACK_PLACE_FIELD, `${names.join(', ')}: ${siteUrl}${search}`);
  return link.href;
}
