import { useEffect, useLayoutEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import type { MapPosition, Size } from '../../types/geometry';
import { toLatLng } from '../../utils/coordinates';
import { wholeImageZoom } from '../../utils/rotation';

interface StartViewProps {
  image: Size;
  /** Where to start instead of with the whole image. */
  position?: MapPosition;
  /** Told once, when the map goes away. Keep it the same between renders. */
  onLeave?: (position: MapPosition) => void;
}

/**
 * Starts a map in the middle of its image, as close as it would be with north up, or where the player left it. Leaflet
 * itself fits the image to the map's container, which is larger than what is seen of it when the map is turned. Draws
 * nothing.
 */
export function StartView({ image, position, onLeave }: StartViewProps) {
  const map = useMap();
  // Of the image that the map was made for: this is only about its start.
  const start = useRef({ image, position });

  useLayoutEffect(() => {
    const frame = map.getContainer().parentElement;
    if (!frame) return;
    const { image: size, position: left } = start.current;
    if (left) {
      map.setView(left.center, left.zoom, { animate: false });
      return;
    }
    const room = { width: frame.clientWidth, height: frame.clientHeight };
    const middle = toLatLng({ x: size.width / 2, y: size.height / 2 }, size);
    map.setView(middle, wholeImageZoom(size, room, 0), { animate: false });
  }, [map]);

  useEffect(() => {
    if (!onLeave) return;
    let last: MapPosition | undefined;
    // While it moves: when this ends, the map cannot be asked any more.
    const remember = () => {
      last = { center: map.getCenter(), zoom: map.getZoom() };
    };
    map.on('moveend', remember);
    return () => {
      map.off('moveend', remember);
      if (last) onLeave(last);
    };
  }, [map, onLeave]);

  return null;
}
