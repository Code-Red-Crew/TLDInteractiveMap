import { divIcon } from 'leaflet';
import { GROUP_COLORS, MARKER_SIZE, MARKER_TYPES, TYPE_GROUPS } from '../../constants/markers';
import { TYPE_ICONS } from '../../constants/typeIcons';

/**
 * Leaflet needs HTML instead of a component; this matches `LineIcon`. The icons are made
 * once, because Leaflet rebuilds a marker whenever it gets a new icon object.
 */
const createIcons = (className: string) =>
  new Map(
    MARKER_TYPES.map((type) => [
      type,
      divIcon({
        className,
        iconSize: [MARKER_SIZE, MARKER_SIZE],
        html: `<span class="line-icon" style="background: ${GROUP_COLORS[TYPE_GROUPS[type]]}"><svg viewBox="0 0 24 24"><path d="${TYPE_ICONS[type]}" /></svg></span>`,
      }),
    ]),
  );

export const markerIcons = createIcons('map-marker');

/** Icons of the markers that the player added. */
export const ownMarkerIcons = createIcons('map-marker is-own');
