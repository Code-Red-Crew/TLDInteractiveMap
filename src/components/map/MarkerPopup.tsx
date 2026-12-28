import type { Popup as LeafletPopup } from 'leaflet';
import { memo, useLayoutEffect, useRef } from 'react';
import { Popup, useMap, useMapEvents } from 'react-leaflet';
import { ICON_PIXELS } from '../../constants/markers';
import type { IconSize } from '../../enums/IconSize';
import type { Size } from '../../types/geometry';
import { toLatLng } from '../../utils/coordinates';
import { MarkerCard, type MarkerCardProps } from './MarkerCard';
import { turnPopupPan } from './turnPopupPan';

interface MarkerPopupProps extends MarkerCardProps {
  image: Size;
  iconSize: IconSize;
  /** Degrees the map is turned clockwise. */
  rotation: number;
  /** Screen pixels kept free on the right side of the map. */
  roomRight: number;
}

/**
 * Popup of the selected marker. Leaflet's own ways to close it are off, because the
 * selection in the address decides whether it is open.
 *
 * Leaflet moves the map to the popup each time it renders. `memo` keeps that to when it
 * opens, as long as the props stay the same.
 */
export const MarkerPopup = memo(function MarkerPopup({
  image,
  marker,
  iconSize,
  rotation,
  roomRight,
  onClose,
  ...card
}: MarkerPopupProps) {
  const map = useMap();
  const popup = useRef<LeafletPopup>(null);

  // Before the popup opens, which is when it first moves the map.
  useLayoutEffect(() => {
    if (popup.current) turnPopupPan(popup.current, map, rotation, roomRight);
  }, [map, rotation, roomRight]);

  useMapEvents({
    click: onClose,
    keydown: ({ originalEvent }) => {
      if (originalEvent.key !== 'Escape') return;
      // Only the popup closes, not also what is around the map.
      originalEvent.stopPropagation();
      onClose();
    },
  });

  return (
    <Popup
      ref={popup}
      position={toLatLng(marker, image)}
      // Keep the marker itself visible below the tip. The CSS that keeps the popup upright uses the same gap.
      offset={[0, -ICON_PIXELS[iconSize] / 2]}
      closeButton={false}
      closeOnClick={false}
      closeOnEscapeKey={false}
      autoClose={false}
    >
      <MarkerCard marker={marker} onClose={onClose} {...card} />
    </Popup>
  );
});
