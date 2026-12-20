import { memo } from 'react';
import { Popup, useMapEvents } from 'react-leaflet';
import type { Marker } from '../../data/schema';
import type { Size } from '../../types/geometry';
import { toLatLng } from '../../utils/coordinates';
import { MarkerDetails } from './MarkerDetails';

interface MarkerPopupProps {
  marker: Marker;
  image: Size;
  onClose: () => void;
}

/**
 * Popup of the selected marker. Leaflet's own ways to close it are off, because the
 * selection in the address decides whether it is open.
 *
 * Leaflet moves the map to the popup each time it renders. `memo` keeps that to when it
 * opens, as long as the props stay the same.
 */
export const MarkerPopup = memo(function MarkerPopup({ marker, image, onClose }: MarkerPopupProps) {
  useMapEvents({
    click: onClose,
    keydown: ({ originalEvent }) => {
      if (originalEvent.key === 'Escape') onClose();
    },
  });

  return (
    <Popup
      position={toLatLng(marker, image)}
      // Keep the marker itself visible below the tip.
      offset={[0, -4]}
      closeButton={false}
      closeOnClick={false}
      closeOnEscapeKey={false}
      autoClose={false}
    >
      <MarkerDetails marker={marker} onClose={onClose} />
    </Popup>
  );
});
