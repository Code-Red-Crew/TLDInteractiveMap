import type { LatLngTuple } from 'leaflet';
import { Marker } from 'react-leaflet';
import { FOUND_OPACITY } from '../../constants/markers';
import type { MarkerType } from '../../enums/MarkerType';
import { markerIcons, ownMarkerIcons } from './markerIcons';

interface RegionMarkerProps {
  name: string;
  type: MarkerType;
  position: LatLngTuple;
  isOwn: boolean;
  isFound: boolean;
  onSelect: () => void;
}

export function RegionMarker({
  name,
  type,
  position,
  isOwn,
  isFound,
  onSelect,
}: RegionMarkerProps) {
  return (
    <Marker
      position={position}
      icon={(isOwn ? ownMarkerIcons : markerIcons).get(type)}
      title={name}
      opacity={isFound ? FOUND_OPACITY : 1}
      riseOnHover
      eventHandlers={{
        click: onSelect,
        // Leaflet makes markers focusable, but opens only its own popups with the keyboard.
        keydown: ({ originalEvent }) => {
          if (originalEvent.key !== 'Enter' && originalEvent.key !== ' ') return;
          originalEvent.preventDefault();
          onSelect();
        },
      }}
    />
  );
}
