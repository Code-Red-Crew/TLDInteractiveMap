import type { LatLngTuple } from 'leaflet';
import { Marker } from 'react-leaflet';
import { FOUND_OPACITY } from '../../constants/markers';
import type { IconSize } from '../../enums/IconSize';
import type { MarkerType } from '../../enums/MarkerType';
import { markerIcon } from './markerIcons';

interface RegionMarkerProps {
  name: string;
  type: MarkerType;
  position: LatLngTuple;
  size: IconSize;
  isOwn: boolean;
  isFound: boolean;
  /** Its popup is open. */
  isSelected: boolean;
  onSelect: () => void;
}

export function RegionMarker({
  name,
  type,
  position,
  size,
  isOwn,
  isFound,
  isSelected,
  onSelect,
}: RegionMarkerProps) {
  return (
    <Marker
      position={position}
      icon={markerIcon(type, size, isOwn, isSelected)}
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
