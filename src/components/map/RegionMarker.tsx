import type { LatLngTuple } from 'leaflet';
import { CircleMarker, Popup } from 'react-leaflet';
import { GROUP_COLORS, MARKER_RADIUS, MARKER_STYLE, TYPE_GROUPS } from '../../constants/markers';
import type { Marker } from '../../data/schema';
import { MarkerDetails } from './MarkerDetails';

interface RegionMarkerProps {
  marker: Marker;
  position: LatLngTuple;
}

export function RegionMarker({ marker, position }: RegionMarkerProps) {
  return (
    <CircleMarker
      center={position}
      radius={MARKER_RADIUS}
      pathOptions={{ ...MARKER_STYLE, fillColor: GROUP_COLORS[TYPE_GROUPS[marker.type]] }}
    >
      <Popup>
        <MarkerDetails marker={marker} />
      </Popup>
    </CircleMarker>
  );
}
