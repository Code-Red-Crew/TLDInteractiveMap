import { CircleMarker } from 'react-leaflet';
import { GROUP_COLORS, TYPE_GROUPS } from '../../constants/markers';
import type { MarkerType } from '../../enums/MarkerType';
import type { Point, Size } from '../../types/geometry';
import { toLatLng } from '../../utils/coordinates';
import { MapClicks } from '../map/MapClicks';

interface PositionPickerProps {
  image: Size;
  type: MarkerType;
  position: Point | undefined;
  onPick: (position: Point) => void;
}

/** Reports where the map is clicked and shows a dot there, in the colour of the marker's group. */
export function PositionPicker({ image, type, position, onPick }: PositionPickerProps) {
  return (
    <>
      <MapClicks image={image} onClick={onPick} />
      {position && (
        <CircleMarker
          center={toLatLng(position, image)}
          interactive={false}
          pathOptions={{ color: GROUP_COLORS[TYPE_GROUPS[type]], fillOpacity: 1 }}
        />
      )}
    </>
  );
}
