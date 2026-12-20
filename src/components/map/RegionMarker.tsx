import type { LatLngTuple } from 'leaflet';
import { CircleMarker, Popup } from 'react-leaflet';
import { MARKER_RADIUS } from '../../constants/markers';
import type { Marker } from '../../data/schema';
import { markerStyle } from '../../utils/markers';
import { MarkerDetails } from './MarkerDetails';

interface RegionMarkerProps {
  marker: Marker;
  position: LatLngTuple;
}

export function RegionMarker({ marker, position }: RegionMarkerProps) {
  return (
    <CircleMarker center={position} radius={MARKER_RADIUS} pathOptions={markerStyle(marker.type)}>
      <Popup>
        <MarkerDetails marker={marker} />
      </Popup>
    </CircleMarker>
  );
}
