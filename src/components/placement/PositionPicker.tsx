import { Marker, useMapEvents } from 'react-leaflet';
import type { MarkerType } from '../../enums/MarkerType';
import type { Point, Size } from '../../types/geometry';
import { fromLatLng, toLatLng } from '../../utils/coordinates';
import { markerIcons } from '../map/markerIcons';

interface PositionPickerProps {
  image: Size;
  type: MarkerType;
  position: Point | undefined;
  onPick: (position: Point) => void;
}

/** Reports where the map is clicked and previews the marker there. */
export function PositionPicker({ image, type, position, onPick }: PositionPickerProps) {
  useMapEvents({ click: ({ latlng }) => onPick(fromLatLng(latlng, image)) });

  return (
    position && (
      <Marker
        position={toLatLng(position, image)}
        icon={markerIcons.get(type)}
        interactive={false}
      />
    )
  );
}
