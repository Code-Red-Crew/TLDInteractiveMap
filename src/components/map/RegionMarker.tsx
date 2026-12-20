import type { LatLngTuple } from 'leaflet';
import { CircleMarker } from 'react-leaflet';
import { MARKER_RADIUS } from '../../constants/markers';
import type { MarkerType } from '../../enums/MarkerType';
import { markerStyle } from '../../utils/markers';

interface RegionMarkerProps {
  type: MarkerType;
  position: LatLngTuple;
  onSelect: () => void;
}

export function RegionMarker({ type, position, onSelect }: RegionMarkerProps) {
  return (
    <CircleMarker
      center={position}
      radius={MARKER_RADIUS}
      pathOptions={markerStyle(type)}
      // A click on the map itself closes the popup, so marker clicks must not reach it.
      bubblingMouseEvents={false}
      eventHandlers={{ click: onSelect }}
    />
  );
}
