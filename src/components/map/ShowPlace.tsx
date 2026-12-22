import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import { PLACE_ZOOM } from '../../constants/map';
import type { Point, Size } from '../../types/geometry';
import { toLatLng } from '../../utils/coordinates';

interface ShowPlaceProps {
  /** The map moves there each time that this is another object. */
  place: Point;
  image: Size;
}

/** Moves the map to a place, and closer when it is far out. Draws nothing. */
export function ShowPlace({ place, image }: ShowPlaceProps) {
  const map = useMap();

  useEffect(() => {
    map.setView(toLatLng(place, image), Math.max(map.getZoom(), PLACE_ZOOM));
    // A changed image is another map, which starts anew.
  }, [map, place, image]);

  return null;
}
