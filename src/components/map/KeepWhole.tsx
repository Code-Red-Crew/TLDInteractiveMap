import { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import type { Size } from '../../types/geometry';
import { toLatLng } from '../../utils/coordinates';
import { wholeImageZoom } from '../../utils/rotation';

interface KeepWholeProps {
  image: Size;
  /** Degrees the map is turned clockwise. */
  rotation: number;
}

/** A map that is seen whole is still seen whole after a turn. One that the player zoomed into stays as it is. */
export function KeepWhole({ image: { width, height }, rotation }: KeepWholeProps) {
  const map = useMap();
  // Leaflet first shows a map as if it were not turned.
  const shownRotation = useRef(0);

  useEffect(() => {
    const frame = map.getContainer().parentElement;
    const before = shownRotation.current;
    shownRotation.current = rotation;
    if (!frame || before === rotation) return;
    const image = { width, height };
    const room = { width: frame.clientWidth, height: frame.clientHeight };
    if (map.getZoom() > wholeImageZoom(image, room, before)) return;
    // The turn changed the size of the map.
    map.invalidateSize({ animate: false });
    const middle = toLatLng({ x: width / 2, y: height / 2 }, image);
    map.setView(middle, wholeImageZoom(image, room, rotation), { animate: false });
  }, [map, width, height, rotation]);

  return null;
}
