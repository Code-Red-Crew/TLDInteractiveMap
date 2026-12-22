import type { Popup as LeafletPopup } from 'leaflet';
import { memo, useLayoutEffect, useRef } from 'react';
import { Popup, useMap, useMapEvents } from 'react-leaflet';
import { ICON_PIXELS } from '../../constants/markers';
import type { Interior } from '../../data/interiorSchema';
import type { Marker } from '../../data/schema';
import { EditorKind } from '../../enums/EditorKind';
import type { IconSize } from '../../enums/IconSize';
import type { MarkerType } from '../../enums/MarkerType';
import type { Editor } from '../../types/editor';
import type { Size } from '../../types/geometry';
import { toLatLng } from '../../utils/coordinates';
import { entranceFloor } from '../../utils/interiors';
import { isOwnMarker } from '../../utils/ownMarkers';
import { InteriorPeek } from '../interior/InteriorPeek';
import { MarkerDetails } from './MarkerDetails';
import { turnPopupPan } from './turnPopupPan';

/** Opens a building on a floor. */
export type LookInside = (regionId: string, markerId: string, spot: { floorId: string }) => void;

interface MarkerPopupProps {
  regionId: string;
  image: Size;
  marker: Marker;
  note: string | undefined;
  isFound: boolean;
  iconSize: IconSize;
  /** Degrees the map is turned clockwise. */
  rotation: number;
  onToggleFound: (regionId: string, markerId: string) => void;
  onEdit: (editor: Editor) => void;
  onHideType: (type: MarkerType) => void;
  onReport: () => void;
  /** The inside of the marker's building, if it is known. */
  interior?: Interior;
  onLookInside?: LookInside;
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
  rotation,
  onToggleFound,
  onEdit,
  onHideType,
  onReport,
  interior,
  onLookInside,
  onClose,
}: MarkerPopupProps) {
  const isOwn = isOwnMarker(marker);
  const map = useMap();
  const popup = useRef<LeafletPopup>(null);

  // Before the popup opens, which is when it first moves the map.
  useLayoutEffect(() => {
    if (popup.current) turnPopupPan(popup.current, map, rotation);
  }, [map, rotation]);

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
        onReport={onReport}
        onClose={onClose}
      >
        {interior && onLookInside && (
          <InteriorPeek
            interior={interior}
            onLookInside={() =>
              onLookInside(regionId, marker.id, { floorId: entranceFloor(interior).id })
            }
          />
        )}
      </MarkerDetails>
    </Popup>
  );
});
