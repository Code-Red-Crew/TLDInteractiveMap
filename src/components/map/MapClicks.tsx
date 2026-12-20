import { useMapEvents } from 'react-leaflet';
import type { Point, Size } from '../../types/geometry';
import { fromLatLng } from '../../utils/coordinates';

interface MapClicksProps {
  image: Size;
  onClick: (position: Point) => void;
}

/** Reports where the map is clicked, in pixels of its image. Draws nothing. */
export function MapClicks({ image, onClick }: MapClicksProps) {
  useMapEvents({ click: ({ latlng }) => onClick(fromLatLng(latlng, image)) });
  return null;
}
