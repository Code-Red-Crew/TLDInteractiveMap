import { useEffect } from 'react';
import { CircleMarker, useMapEvents } from 'react-leaflet';
import { MARKER_RADIUS } from '../../constants/markers';
import type { MarkerType } from '../../enums/MarkerType';
import type { Point, Size } from '../../types/geometry';
import { fromLatLng, imageBounds, toLatLng } from '../../utils/coordinates';
import { markerStyle } from '../../utils/markers';

interface PositionPickerProps {
  image: Size;
  type: MarkerType;
  position: Point | undefined;
  onPick: (position: Point) => void;
}

/** Reports where the map is clicked and previews the marker there. */
export function PositionPicker({ image, type, position, onPick }: PositionPickerProps) {
  const map = useMapEvents({ click: ({ latlng }) => onPick(fromLatLng(latlng, image)) });

  // Let the map move past its edges, so that spots under the panel can be reached.
  useEffect(() => {
    map.setMaxBounds(undefined);
    return () => {
      map.setMaxBounds(imageBounds(image));
    };
  }, [map, image]);

  return (
    position && (
      <CircleMarker
        center={toLatLng(position, image)}
        radius={MARKER_RADIUS}
        pathOptions={markerStyle(type)}
        interactive={false}
      />
    )
  );
}
