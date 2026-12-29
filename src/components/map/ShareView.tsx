import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import type { Size } from '../../types/geometry';
import { fromLatLng } from '../../utils/coordinates';
import { sharePageView } from '../../utils/pageView';

interface ShareViewProps {
  image: Size;
  rotation: number;
}

/** Lets others ask where the map looks. Draws nothing. */
export function ShareView({ image, rotation }: ShareViewProps) {
  const map = useMap();
  useEffect(
    () =>
      sharePageView(() => ({
        middle: fromLatLng(map.getCenter(), image),
        zoom: map.getZoom(),
        rotation,
      })),
    [map, image, rotation],
  );
  return null;
}
