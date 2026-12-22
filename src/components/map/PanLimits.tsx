import { useLayoutEffect } from 'react';
import { useMap } from 'react-leaflet';
import { POPUP_ROOM_PIXELS } from '../../constants/map';
import type { Size } from '../../types/geometry';
import { panBounds } from '../../utils/coordinates';

interface PanLimitsProps extends Size {
  hasPopup: boolean;
}

/** Keeps the map from being moved out of sight, but leaves room for an open popup, which moves the map into view. */
export function PanLimits({ width, height, hasPopup }: PanLimitsProps) {
  const map = useMap();

  // Before a popup opens, which moves the map.
  useLayoutEffect(() => {
    // Leaflet sends `zoomend` before it checks the limits.
    const update = () => {
      const room = hasPopup ? POPUP_ROOM_PIXELS / map.getZoomScale(map.getZoom(), 0) : 0;
      map.setMaxBounds(panBounds({ width, height }, room));
    };
    update();
    map.on('zoomend', update);
    return () => {
      map.off('zoomend', update);
    };
  }, [map, width, height, hasPopup]);

  return null;
}
