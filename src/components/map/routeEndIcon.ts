import { divIcon, type DivIcon } from 'leaflet';
import { DRAWING_COLOR_VALUES, ROUTE_END_PIXELS } from '../../constants/drawings';
import type { DrawingColor } from '../../enums/DrawingColor';

const icons = new Map<DrawingColor, DivIcon>();

/** Pencil cross that marks where a route starts and ends. Made once per colour. */
export function routeEndIcon(color: DrawingColor): DivIcon {
  const existing = icons.get(color);
  if (existing) return existing;

  const icon = divIcon({
    className: 'route-end',
    iconSize: [ROUTE_END_PIXELS, ROUTE_END_PIXELS],
    html: `<svg viewBox="0 0 14 14" stroke="${DRAWING_COLOR_VALUES[color]}"><path d="M2 2l10 10M12 2L2 12" /></svg>`,
  });
  icons.set(color, icon);
  return icon;
}
