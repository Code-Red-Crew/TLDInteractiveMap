import { Marker } from 'react-leaflet';
import { IconSize } from '../../enums/IconSize';
import type { MarkerType } from '../../enums/MarkerType';
import type { Point, Size } from '../../types/geometry';
import { toLatLng } from '../../utils/coordinates';
import { MapClicks } from '../map/MapClicks';
import { markerIcon } from '../map/markerIcons';

interface PositionPickerProps {
  image: Size;
  type: MarkerType;
  position: Point | undefined;
  onPick: (position: Point) => void;
}

/** Reports where the map is clicked and previews the marker there. */
export function PositionPicker({ image, type, position, onPick }: PositionPickerProps) {
  return (
    <>
      <MapClicks image={image} onClick={onPick} />
      {position && (
        <Marker
          position={toLatLng(position, image)}
          icon={markerIcon(type, IconSize.Medium)}
          interactive={false}
        />
      )}
    </>
  );
}
