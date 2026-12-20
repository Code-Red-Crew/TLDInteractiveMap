import type { LatLngTuple } from 'leaflet';
import { CircleMarker, Popup } from 'react-leaflet';
import { CATEGORY_COLORS, MARKER_RADIUS, MARKER_STYLE } from '../../constants/markers';
import type { Marker } from '../../data/schema';

interface RegionMarkerProps {
  marker: Marker;
  position: LatLngTuple;
}

export function RegionMarker({ marker, position }: RegionMarkerProps) {
  return (
    <CircleMarker
      center={position}
      radius={MARKER_RADIUS}
      pathOptions={{ ...MARKER_STYLE, fillColor: CATEGORY_COLORS[marker.category] }}
    >
      <Popup>
        <strong>{marker.name}</strong>
        {marker.description && <p>{marker.description}</p>}
      </Popup>
    </CircleMarker>
  );
}
