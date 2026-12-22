import { GROUP_COLORS, ICON_PIXELS, TYPE_GROUPS } from '../constants/markers';
import { CLIMB_BOTTOM_ICON, TYPE_ICONS } from '../constants/typeIcons';
import type { Marker } from '../data/schema';
import type { IconSize } from '../enums/IconSize';
import { text } from '../text_resources';
import type { DrawnMarker } from '../types/drawnMarker';
import { mayBeMissing } from './markers';
import { isOwnMarker } from './ownMarkers';

interface DrawingState {
  iconSize: IconSize;
  foundIds: ReadonlySet<string>;
  selectedId: string | undefined;
}

/**
 * The badges to draw for the markers, in drawing order: lower on the map lies on top, rope climbs above
 * that, because a rope is easily buried, and the open marker on top of all. A rope climb has two badges, its
 * bottom with the rope and then its top.
 */
export function drawnMarkers(
  markers: readonly Marker[],
  { iconSize, foundIds, selectedId }: DrawingState,
): DrawnMarker[] {
  const size = ICON_PIXELS[iconSize];
  return markers
    .flatMap((marker): DrawnMarker[] => {
      const isSelected = marker.id === selectedId;
      const isFound = foundIds.has(marker.id);
      const color = GROUP_COLORS[TYPE_GROUPS[marker.type]];
      const top: DrawnMarker = {
        marker,
        name: marker.name,
        spot: { x: marker.x, y: marker.y },
        look: {
          icon: TYPE_ICONS[marker.type],
          color,
          size,
          isOwn: isOwnMarker(marker),
          isRandom: mayBeMissing(marker),
          isSelected,
        },
        isFound,
      };
      if (!marker.climb) return [top];

      const { bottom, hasRope } = marker.climb;
      return [
        {
          marker,
          name: text.marker.climbBottom(marker.name),
          spot: bottom,
          look: {
            icon: CLIMB_BOTTOM_ICON,
            color,
            // `MarkerLayer` draws it smaller, by the zoom.
            size,
            isOwn: false,
            isRandom: false,
            isSelected,
          },
          isFound,
          rope: { top: top.spot, isMissing: !hasRope },
        },
        top,
      ];
    })
    .sort(
      (a, b) =>
        Number(a.look.isSelected) - Number(b.look.isSelected) ||
        Number(a.marker.climb !== undefined) - Number(b.marker.climb !== undefined) ||
        // Not the badge's own place: the top of a climb must lie on the end of its rope.
        a.marker.y - b.marker.y,
    );
}
