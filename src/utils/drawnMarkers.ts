import { GROUP_COLORS, ICON_PIXELS, TYPE_GROUPS } from '../constants/markers';
import { ROPE_COLORS } from '../constants/ropes';
import { CLIMB_BOTTOM_ICON, TYPE_ICONS } from '../constants/typeIcons';
import type { Marker } from '../data/schema';
import { BadgeShape } from '../enums/BadgeShape';
import type { IconSize } from '../enums/IconSize';
import { text } from '../text_resources';
import type { DrawnMarker } from '../types/drawnMarker';
import { mayBeMissing } from './markers';
import { isOwnMarker } from './ownMarkers';

interface DrawingState {
  iconSize: IconSize;
  foundIds: ReadonlySet<string>;
  selectedId: string | undefined;
  /** The other markers are faded. Undefined: none is. */
  highlightedIds?: ReadonlySet<string>;
}

/**
 * The badges to draw for the markers, in drawing order: lower on the map lies on top, rope climbs above
 * that, because they are easily buried, then highlighted ones, and the open marker on top of all. A rope climb
 * has two badges: its bottom, with an arrow up the cliff, and then its top.
 */
export function drawnMarkers(
  markers: readonly Marker[],
  { iconSize, foundIds, selectedId, highlightedIds }: DrawingState,
): DrawnMarker[] {
  const size = ICON_PIXELS[iconSize];
  return markers
    .flatMap((marker): DrawnMarker[] => {
      const isSelected = marker.id === selectedId;
      const isFound = foundIds.has(marker.id);
      const isFaded = highlightedIds !== undefined && !highlightedIds.has(marker.id) && !isSelected;
      const color = GROUP_COLORS[TYPE_GROUPS[marker.type]];
      const top: DrawnMarker = {
        marker,
        name: marker.name,
        spot: { x: marker.x, y: marker.y },
        look: {
          icon: TYPE_ICONS[marker.type],
          shape: BadgeShape.Square,
          color,
          size,
          isOwn: isOwnMarker(marker),
          isRandom: mayBeMissing(marker),
          isSelected,
        },
        isFound,
        isFaded,
      };
      if (!marker.climb) return [top];

      const { bottom, hasRope } = marker.climb;
      const ropeColor = hasRope ? ROPE_COLORS.inPlace : ROPE_COLORS.missing;
      return [
        {
          marker,
          name: text.marker.climbBottom(marker.name),
          spot: bottom,
          look: {
            icon: CLIMB_BOTTOM_ICON,
            shape: BadgeShape.Compass,
            color,
            // `MarkerLayer` draws it smaller, by the zoom.
            size,
            isOwn: false,
            isRandom: false,
            isSelected,
          },
          isFound,
          isFaded,
          climbTop: top.spot,
        },
        { ...top, look: { ...top.look, shape: BadgeShape.Rope, color: ropeColor } },
      ];
    })
    .sort(
      (a, b) =>
        Number(a.look.isSelected) - Number(b.look.isSelected) ||
        Number(b.isFaded) - Number(a.isFaded) ||
        Number(a.marker.climb !== undefined) - Number(b.marker.climb !== undefined) ||
        // Not the badge's own place: the top of a climb must lie over its bottom.
        a.marker.y - b.marker.y,
    );
}
