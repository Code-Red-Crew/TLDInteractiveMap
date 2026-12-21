import { divIcon, type DivIcon } from 'leaflet';
import { GROUP_COLORS, ICON_PIXELS, TYPE_GROUPS } from '../../constants/markers';
import { TYPE_ICONS } from '../../constants/typeIcons';
import type { IconSize } from '../../enums/IconSize';
import type { MarkerType } from '../../enums/MarkerType';

const icons = new Map<string, DivIcon>();

/**
 * Leaflet needs HTML instead of a component; this matches `LineIcon`. Each icon is made
 * once, because Leaflet rebuilds a marker whenever it gets a new icon object.
 */
export function markerIcon(
  type: MarkerType,
  size: IconSize,
  isOwn = false,
  isSelected = false,
): DivIcon {
  const key = `${type} ${size} ${isOwn} ${isSelected}`;
  const existing = icons.get(key);
  if (existing) return existing;

  const icon = divIcon({
    className: ['map-marker', isOwn && 'is-own', isSelected && 'is-selected']
      .filter(Boolean)
      .join(' '),
    iconSize: [ICON_PIXELS[size], ICON_PIXELS[size]],
    html: `<span class="line-icon" style="background: ${GROUP_COLORS[TYPE_GROUPS[type]]}"><svg viewBox="0 0 24 24"><path d="${TYPE_ICONS[type]}" /></svg></span>`,
  });
  icons.set(key, icon);
  return icon;
}
