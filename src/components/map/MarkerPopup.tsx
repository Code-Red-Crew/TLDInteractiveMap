import { memo } from 'react';
import { Popup, useMapEvents } from 'react-leaflet';
import { POPUP_PAN_PADDING_BOTTOM_RIGHT, POPUP_PAN_PADDING_TOP_LEFT } from '../../constants/map';
import { ICON_PIXELS } from '../../constants/markers';
import type { Marker } from '../../data/schema';
import { EditorKind } from '../../enums/EditorKind';
import type { IconSize } from '../../enums/IconSize';
import type { MarkerType } from '../../enums/MarkerType';
import type { Editor } from '../../types/editor';
import type { Size } from '../../types/geometry';
import { toLatLng } from '../../utils/coordinates';
import { isOwnMarker } from '../../utils/ownMarkers';
import { MarkerDetails } from './MarkerDetails';

interface MarkerPopupProps {
  regionId: string;
  image: Size;
  marker: Marker;
  note: string | undefined;
  isFound: boolean;
  iconSize: IconSize;
  onToggleFound: (regionId: string, markerId: string) => void;
  onEdit: (editor: Editor) => void;
  onHideType: (type: MarkerType) => void;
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
  regionId,
  image,
  marker,
  note,
  isFound,
  iconSize,
  onToggleFound,
  onEdit,
  onHideType,
  onClose,
}: MarkerPopupProps) {
  const isOwn = isOwnMarker(marker);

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
      offset={[0, -ICON_PIXELS[iconSize] / 2]}
      autoPanPaddingTopLeft={POPUP_PAN_PADDING_TOP_LEFT}
      autoPanPaddingBottomRight={POPUP_PAN_PADDING_BOTTOM_RIGHT}
      closeButton={false}
      closeOnClick={false}
      closeOnEscapeKey={false}
      autoClose={false}
    >
      <MarkerDetails
        marker={marker}
        isOwn={isOwn}
        note={note}
        isFound={isFound}
        onToggleFound={() => onToggleFound(regionId, marker.id)}
        onEdit={() =>
          onEdit({ kind: isOwn ? EditorKind.OwnMarker : EditorKind.Note, markerId: marker.id })
        }
        onHideType={() => {
          // An open marker is always shown, so close it first.
          onClose();
          onHideType(marker.type);
        }}
        onClose={onClose}
      />
    </Popup>
  );
});
