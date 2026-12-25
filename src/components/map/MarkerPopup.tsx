import type { Popup as LeafletPopup } from 'leaflet';
import { memo, useLayoutEffect, useRef } from 'react';
import { Popup, useMap, useMapEvents } from 'react-leaflet';
import { ICON_PIXELS } from '../../constants/markers';
import type { Interior } from '../../data/interiorSchema';
import type { LootList } from '../../data/lootSchema';
import type { Connection, Marker } from '../../data/schema';
import { EditorKind } from '../../enums/EditorKind';
import { FloorKind } from '../../enums/FloorKind';
import type { IconSize } from '../../enums/IconSize';
import { MarkerType } from '../../enums/MarkerType';
import type { SurvivalMode } from '../../enums/SurvivalMode';
import type { Editor } from '../../types/editor';
import type { Size } from '../../types/geometry';
import { toLatLng } from '../../utils/coordinates';
import { entranceFloor } from '../../utils/interiors';
import { isOwnMarker } from '../../utils/ownMarkers';
import { DoorLink } from '../interior/DoorLink';
import { LayoutList } from '../interior/LayoutList';
import { InteriorPeek } from '../interior/InteriorPeek';
import type { IndoorSpot } from '../../utils/selection';
import { LeadsTo } from './LeadsTo';
import { LootTable } from './LootTable';
import { MarkerDetails } from './MarkerDetails';
import { turnPopupPan } from './turnPopupPan';

/** Opens a building on a floor. */
export type LookInside = (regionId: string, markerId: string, spot: IndoorSpot) => void;

/** Goes through a door on a plan. */
export type GoThrough = (regionId: string, door: Marker) => void;

/** What the card of an exit needs to open the region behind it. */
export interface ExitLinks {
  /** Ids of the regions that have a map. */
  openRegionIds: ReadonlySet<string>;
  onFollow: (fromRegionId: string, connection: Connection) => void;
}

interface MarkerPopupProps {
  regionId: string;
  image: Size;
  marker: Marker;
  note: string | undefined;
  /** What the player's save says about it. */
  saveText?: string;
  /** What it can hold by chance, if it is a container. */
  loot: LootList | undefined;
  /** The player's difficulty, if they chose one. */
  mode: SurvivalMode | undefined;
  isFound: boolean;
  iconSize: IconSize;
  /** Degrees the map is turned clockwise. */
  rotation: number;
  /** Screen pixels kept free on the right side of the map. */
  roomRight: number;
  onToggleFound: (regionId: string, markerId: string) => void;
  onEdit: (editor: Editor) => void;
  /** Left out when the marker has no random group with others. */
  onShowGroup?: (regionId: string, markerId: string) => void;
  onHideType: (type: MarkerType) => void;
  onReport: () => void;
  /** The inside of the marker's building, if it is known. */
  interior?: Interior;
  onLookInside?: LookInside;
  exitLinks?: ExitLinks;
  /** Goes through the marker, if it is a door. */
  onGoThrough?: GoThrough;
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
  saveText,
  loot,
  mode,
  isFound,
  iconSize,
  rotation,
  roomRight,
  onToggleFound,
  onEdit,
  onShowGroup,
  onHideType,
  onReport,
  interior,
  onLookInside,
  exitLinks,
  onGoThrough,
  onClose,
}: MarkerPopupProps) {
  const isOwn = isOwnMarker(marker);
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
      <MarkerDetails
        marker={marker}
        isOwn={isOwn}
        note={note}
        saveText={saveText}
        isFound={isFound}
        onToggleFound={() => onToggleFound(regionId, marker.id)}
        onEdit={() =>
          onEdit({ kind: isOwn ? EditorKind.OwnMarker : EditorKind.Note, markerId: marker.id })
        }
        onShowGroup={
          onShowGroup &&
          (() => {
            // The card would cover them.
            onClose();
            onShowGroup(regionId, marker.id);
          })
        }
        onHideType={() => {
          // An open marker is always shown, so close it first.
          onClose();
          onHideType(marker.type);
        }}
        onReport={onReport}
        onClose={onClose}
        loot={loot && <LootTable loot={loot} modes={marker.modes} mode={mode} />}
      >
        {marker.leadsTo && exitLinks && (
          <LeadsTo
            connections={marker.leadsTo}
            openRegionIds={exitLinks.openRegionIds}
            onOpen={(connection) => exitLinks.onFollow(regionId, connection)}
          />
        )}
        {marker.type === MarkerType.Door && onGoThrough && (
          <DoorLink opens={marker.opens} onOpen={() => onGoThrough(regionId, marker)} />
        )}
        {interior && onLookInside && (
          <InteriorPeek
            interior={interior}
            onLookInside={() =>
              onLookInside(regionId, marker.id, { floorId: entranceFloor(interior).id })
            }
          />
        )}
        {marker.layouts && onLookInside && (
          <LayoutList
            layouts={marker.layouts}
            mode={mode}
            onOpen={(layoutId) =>
              onLookInside(regionId, marker.id, { layoutId, floorId: FloorKind.Ground })
            }
          />
        )}
      </MarkerDetails>
    </Popup>
  );
});
