import { CRS } from 'leaflet';
import { useState, type ReactNode } from 'react';
import { MapContainer, Pane, ZoomControl } from 'react-leaflet';
import { LABEL_PANE } from '../../constants/labels';
import { MAX_ZOOM, MIN_ZOOM, POPUP_PAN_PADDING_BOTTOM_RIGHT, ZOOM_SNAP } from '../../constants/map';
import { ICON_PIXELS } from '../../constants/markers';
import { PAPER_PANE } from '../../constants/paper';
import type { Interior } from '../../data/interiorSchema';
import type { LootLists } from '../../data/lootSchema';
import type { Marker, Region } from '../../data/schema';
import type { IconSize } from '../../enums/IconSize';
import { LoadState } from '../../enums/LoadState';
import type { MarkerType } from '../../enums/MarkerType';
import type { SurvivalMode } from '../../enums/SurvivalMode';
import type { Editor } from '../../types/editor';
import type { MapPosition } from '../../types/geometry';
import { imageBounds } from '../../utils/coordinates';
import { combinedState } from '../../utils/loadState';
import { FitToContainer } from './FitToContainer';
import { MapLoading } from './MapLoading';
import { MapOverlay } from './MapOverlay';
import { MapRotation } from './MapRotation';
import { MarkerCanvas } from './MarkerCanvas';
import type { ExitLinks, GoThrough, LookInside } from './MarkerCard';
import { MarkerPopup } from './MarkerPopup';
import { PanLimits } from './PanLimits';
import { PaperGrain } from './PaperGrain';
import { RegionImage } from './RegionImage';
import { RotationControls, type RotationButtons } from './RotationControls';
import { SmoothZoom } from './SmoothZoom';
import { ShareView } from './ShareView';
import { StartView } from './StartView';
import { TilesAhead } from './TilesAhead';

interface MapViewProps {
  region: Pick<Region, 'id' | 'image'>;
  /** Of everything but the image. */
  dataState?: LoadState;
  /** The markers to show. */
  markers: readonly Marker[];
  selected: Marker | undefined;
  /** The other markers are faded. Undefined: none is. */
  highlightedIds: ReadonlySet<string> | undefined;
  /** The details of the open marker are shown outside the map. */
  hidePopup?: boolean;
  /** Screen pixels that an open popup keeps free on the right side of the map. */
  popupRoomRight?: number;
  foundIds: ReadonlySet<string>;
  /** Containers to mark as empty. */
  emptyIds?: ReadonlySet<string>;
  iconSize: IconSize;
  groupMarkers: boolean;
  /** Notes of the region, by marker id. */
  notes: Readonly<Record<string, string>>;
  /** What the player's save says about the open marker. */
  saveText?: string;
  /** What containers can hold. */
  loot: LootLists;
  /** The player's difficulty, if they chose one. */
  mode: SurvivalMode | undefined;
  /** The texture of the paper. */
  showGrain: boolean;
  showHeights: boolean;
  /** Degrees the map is turned clockwise. */
  rotation: number;
  rotationButtons: RotationButtons;
  onRotate: (rotation: number) => void;
  onSelect: (marker: Marker) => void;
  // Keep these the same between renders; see `MarkerPopup`.
  onClose: () => void;
  onToggleFound: (regionId: string, markerId: string) => void;
  onEdit: (editor: Editor) => void;
  /** Left out when the open marker has no random group with others. */
  onShowGroup?: (regionId: string, markerId: string) => void;
  onHideType: (type: MarkerType) => void;
  onReport: () => void;
  /** The inside of the open marker's building. */
  interior?: Interior;
  onLookInside?: LookInside;
  exitLinks?: ExitLinks;
  onGoThrough?: GoThrough;
  /** Where to start instead of with the whole map. */
  startPosition?: MapPosition;
  /** Told where the map was when it goes away. Keep it the same between renders. */
  onLeave?: (position: MapPosition) => void;
  /** Something lies over the whole map: it cannot be used or focused. */
  isCovered?: boolean;
  /** What is written on the map, under the markers. */
  labels?: ReactNode;
  /** Extra map layers or panels. Panels stay upright while the map turns. */
  children?: ReactNode;
}

/**
 * Leaflet reads its options only on mount, so render this with a `key` per region.
 *
 * Leaflet cannot turn a map, so CSS turns its whole container, made large enough to cover the visible area
 * at any angle. Markers and popups turn back, so they stay upright; `MapOverlay` keeps controls and panels out
 * of it, and `MapRotation` fixes Leaflet's input to match.
 */
export function MapView({
  region,
  dataState = LoadState.Ready,
  markers,
  selected,
  highlightedIds,
  hidePopup = false,
  popupRoomRight = POPUP_PAN_PADDING_BOTTOM_RIGHT.x,
  foundIds,
  emptyIds,
  iconSize,
  groupMarkers,
  notes,
  saveText,
  loot,
  mode,
  showGrain,
  showHeights,
  rotation,
  rotationButtons,
  onRotate,
  onSelect,
  onClose,
  onToggleFound,
  onEdit,
  onShowGroup,
  onHideType,
  onReport,
  interior,
  onLookInside,
  exitLinks,
  onGoThrough,
  startPosition,
  onLeave,
  isCovered = false,
  labels,
  children,
}: MapViewProps) {
  const { image } = region;
  const bounds = imageBounds(image);
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);
  const [imageState, setImageState] = useState(LoadState.Loading);
  const [areTilesLoading, setTilesLoading] = useState(false);

  return (
    // Leaflet's styles for its controls look for the second class, which it only gives the map itself.
    <div
      ref={setFrame}
      className="map-frame leaflet-touch"
      inert={isCovered}
      // Read by the CSS that turns the map and keeps its markers and popups upright. Here, and not in an effect, so
      // a new map starts turned instead of swinging round from north.
      style={{
        '--map-rotation': `${rotation}deg`,
        '--marker-icon-pixels': `${ICON_PIXELS[iconSize]}px`,
      }}
    >
      <MapContainer
        className="map"
        crs={CRS.Simple}
        bounds={bounds}
        zoomSnap={ZOOM_SNAP}
        // `SmoothZoom` handles the wheel.
        scrollWheelZoom={false}
        minZoom={MIN_ZOOM}
        maxZoom={MAX_ZOOM}
        attributionControl={false}
        // Added below, in the bottom corner, away from the difficulty tabs.
        zoomControl={false}
        // Otherwise a closed popup stays on screen as an empty bubble while it fades.
        fadeAnimation={false}
      >
        <StartView image={image} position={startPosition} onLeave={onLeave} />
        <FitToContainer />
        {!isCovered && <ShareView image={image} rotation={rotation} />}
        <PanLimits
          width={image.width}
          height={image.height}
          hasPopup={selected !== undefined && !hidePopup}
        />
        <MapRotation rotation={rotation} />
        <SmoothZoom />
        <ZoomControl position="bottomright" />
        {/* Added after zoom, so Leaflet puts it above. */}
        <RotationControls rotation={rotation} buttons={rotationButtons} onChange={onRotate} />
        <RegionImage
          image={image}
          showHeights={showHeights}
          onStateChange={setImageState}
          onTilesLoadingChange={setTilesLoading}
        />
        {image.tiles && (
          <TilesAhead
            grid={image.tiles}
            width={image.width}
            height={image.height}
            canLoad={imageState === LoadState.Ready && !areTilesLoading}
          />
        )}
        <Pane name={PAPER_PANE.name} style={{ zIndex: PAPER_PANE.zIndex }}>
          {showGrain && <PaperGrain width={image.width} height={image.height} />}
        </Pane>
        <Pane name={LABEL_PANE.name} style={{ zIndex: LABEL_PANE.zIndex }}>
          {labels}
        </Pane>
        <MarkerCanvas
          image={image}
          markers={markers}
          foundIds={foundIds}
          emptyIds={emptyIds}
          iconSize={iconSize}
          isGrouped={groupMarkers}
          selectedId={selected?.id}
          highlightedIds={highlightedIds}
          rotation={rotation}
          onSelect={onSelect}
        />
        {selected && !hidePopup && (
          <MarkerPopup
            key={selected.id}
            regionId={region.id}
            image={image}
            marker={selected}
            note={notes[selected.id]}
            saveText={saveText}
            loot={selected.loot === undefined ? undefined : loot[selected.loot]}
            mode={mode}
            isFound={foundIds.has(selected.id)}
            onToggleFound={onToggleFound}
            iconSize={iconSize}
            rotation={rotation}
            roomRight={popupRoomRight}
            onEdit={onEdit}
            onShowGroup={onShowGroup}
            onHideType={onHideType}
            onReport={onReport}
            interior={interior}
            onLookInside={onLookInside}
            exitLinks={exitLinks}
            onGoThrough={onGoThrough}
            onClose={onClose}
          />
        )}
        {frame && (
          <MapOverlay frame={frame}>
            <MapLoading
              map={combinedState(imageState, dataState)}
              areTilesLoading={areTilesLoading}
            />
            {children}
          </MapOverlay>
        )}
      </MapContainer>
    </div>
  );
}
