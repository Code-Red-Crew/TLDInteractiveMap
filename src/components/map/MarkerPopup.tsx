import { memo } from 'react';
import { Popup, useMapEvents } from 'react-leaflet';
import { MARKER_SIZE } from '../../constants/markers';
import type { Marker, Region } from '../../data/schema';
import { toLatLng } from '../../utils/coordinates';
import { MarkerDetails } from './MarkerDetails';

interface MarkerPopupProps {
  region: Region;
  marker: Marker;
  isFound: boolean;
  onToggleFound: (regionId: string, markerId: string) => void;
  onClose: () => void;
}

/**
 * Popup of the selected marker. Leaflet's own ways to close it are off, because the
 * selection in the address decides whether it is open.
 *
 * Leaflet moves the map to the popup each time it renders. `memo` keeps that to when it
 * opens, as long as the props stay the same.
 */
export const MarkerPopup = memo(function MarkerPopup({
  region,
  marker,
  isFound,
  onToggleFound,
  onClose,
}: MarkerPopupProps) {
  useMapEvents({
    click: onClose,
    keydown: ({ originalEvent }) => {
      if (originalEvent.key === 'Escape') onClose();
    },
  });

  return (
    <Popup
      position={toLatLng(marker, region.image)}
      // Keep the marker itself visible below the tip.
      offset={[0, -MARKER_SIZE / 2]}
      closeButton={false}
      closeOnClick={false}
      closeOnEscapeKey={false}
      autoClose={false}
    >
      <MarkerDetails
        marker={marker}
        isFound={isFound}
        onToggleFound={() => onToggleFound(region.id, marker.id)}
        onClose={onClose}
      />
    </Popup>
  );
});
