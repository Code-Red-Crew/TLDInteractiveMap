import { useLayoutEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import type { Size } from '../../types/geometry';
import { toLatLng } from '../../utils/coordinates';
import { wholeImageZoom } from '../../utils/rotation';

interface StartViewProps {
  image: Size;
}

/**
 * Starts a map in the middle of its image, as close as it would be with north up. Leaflet itself fits the image to
 * the map's container, which is larger than what is seen of it when the map is turned. Draws nothing.
 */
export function StartView({ image }: StartViewProps) {
  const map = useMap();
  // Of the image that the map was made for: this is only about its start.
  const start = useRef(image);

  useLayoutEffect(() => {
    const frame = map.getContainer().parentElement;
    if (!frame) return;
    const { width, height } = start.current;
    const room = { width: frame.clientWidth, height: frame.clientHeight };
    const middle = toLatLng({ x: width / 2, y: height / 2 }, start.current);
    map.setView(middle, wholeImageZoom(start.current, room, 0), { animate: false });
  }, [map]);

  return null;
}
