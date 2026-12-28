import type { Interior } from '../../data/interiorSchema';
import type { LootList } from '../../data/lootSchema';
import type { Connection, Marker } from '../../data/schema';
import { EditorKind } from '../../enums/EditorKind';
import { FloorKind } from '../../enums/FloorKind';
import { MarkerType } from '../../enums/MarkerType';
import type { SurvivalMode } from '../../enums/SurvivalMode';
import type { Editor } from '../../types/editor';
import { entranceFloor } from '../../utils/interiors';
import { isOwnMarker } from '../../utils/ownMarkers';
import type { IndoorSpot } from '../../utils/selection';
import { DoorLink } from '../interior/DoorLink';
import { InteriorPeek } from '../interior/InteriorPeek';
import { LayoutList } from '../interior/LayoutList';
import { LeadsTo } from './LeadsTo';
import { LootTable } from './LootTable';
import { MarkerDetails } from './MarkerDetails';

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

export interface MarkerCardProps {
  regionId: string;
  marker: Marker;
  note: string | undefined;
  /** What the player's save says about it. */
  saveText?: string;
  /** What it can hold by chance, if it is a container. */
  loot: LootList | undefined;
  /** The player's difficulty, if they chose one. */
  mode: SurvivalMode | undefined;
  isFound: boolean;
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

/** All about a marker of a map, with what the player can do with it and where it leads. */
export function MarkerCard({
  regionId,
  marker,
  note,
  saveText,
  loot,
  mode,
  isFound,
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
}: MarkerCardProps) {
  const isOwn = isOwnMarker(marker);

  return (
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
  );
}
