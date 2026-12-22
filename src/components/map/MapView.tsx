import { CRS, latLngBounds } from 'leaflet';
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { MapContainer, ZoomControl } from 'react-leaflet';
import { MAX_ZOOM, MIN_ZOOM, PAN_MARGIN, ZOOM_SNAP } from '../../constants/map';
import { ICON_PIXELS } from '../../constants/markers';
import type { Interior } from '../../data/interiorSchema';
import type { Marker, Region } from '../../data/schema';
import type { IconSize } from '../../enums/IconSize';
import { LoadState } from '../../enums/LoadState';
import type { MarkerType } from '../../enums/MarkerType';
import type { Editor } from '../../types/editor';
import { imageBounds } from '../../utils/coordinates';
import { combinedState } from '../../utils/loadState';
import { FitToContainer } from './FitToContainer';
import { MapLoading } from './MapLoading';
import { MapRotation } from './MapRotation';
import { MarkerCanvas } from './MarkerCanvas';
import { MarkerPopup, type LookInside } from './MarkerPopup';
import { RegionImage } from './RegionImage';
import { RotationControls } from './RotationControls';
import { SmoothZoom } from './SmoothZoom';

interface MapViewProps {
  region: Pick<Region, 'id' | 'image'>;
  /** Of everything but the image. */
  dataState?: LoadState;
  /** The markers to show. */
  markers: readonly Marker[];
  selected: Marker | undefined;
  /** The details of the open marker are shown outside the map. */
  hidePopup?: boolean;
  foundIds: ReadonlySet<string>;
  iconSize: IconSize;
  /** Notes of the region, by marker id. */
  notes: Readonly<Record<string, string>>;
  /** Degrees the map is turned clockwise. */
  rotation: number;
  /** Leave out for a map that cannot be turned. */
  onRotate?: (rotation: number) => void;
  onSelect: (marker: Marker) => void;
  // Keep these the same between renders; see `MarkerPopup`.
  onClose: () => void;
  onToggleFound: (regionId: string, markerId: string) => void;
  onEdit: (editor: Editor) => void;
  onHideType: (type: MarkerType) => void;
  onReport: () => void;
  /** The inside of the open marker's building. */
  interior?: Interior;
  onLookInside?: LookInside;
  /** Something lies over the whole map: it cannot be used or focused. */
  isCovered?: boolean;
  /** Extra map layers or panels. Panels stay upright while the map turns. */
  children?: ReactNode;
}

/**
 * Leaflet reads its options only on mount, so render this with a `key` per region.
 *
 * Leaflet cannot turn a map, so CSS turns its whole container, made large enough to cover the visible area
 * at any angle. Controls, panels, markers and popups turn back, so they stay upright; `MapRotation` fixes
 * Leaflet's input to match.
 */
export function MapView({
  region,
  dataState = LoadState.Ready,
  markers,
  selected,
  hidePopup = false,
  foundIds,
  iconSize,
  notes,
  rotation,
  onRotate,
  onSelect,
  onClose,
  onToggleFound,
  onEdit,
  onHideType,
  onReport,
  interior,
  onLookInside,
  isCovered = false,
  children,
}: MapViewProps) {
  const { image } = region;
  const bounds = imageBounds(image);
  const frame = useRef<HTMLDivElement>(null);
  const [imageState, setImageState] = useState(LoadState.Loading);
  const [areTilesLoading, setTilesLoading] = useState(false);

  // Read by the CSS that turns the map and keeps its markers and popups upright.
  useLayoutEffect(() => {
    frame.current?.style.setProperty('--map-rotation', `${rotation}deg`);
    frame.current?.style.setProperty('--marker-icon-pixels', `${ICON_PIXELS[iconSize]}px`);
  }, [rotation, iconSize]);

  return (
    <div ref={frame} className="map-frame" inert={isCovered}>
      <MapContainer
        className="map"
        crs={CRS.Simple}
        bounds={bounds}
        maxBounds={latLngBounds(bounds).pad(PAN_MARGIN)}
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
        <FitToContainer />
        <MapRotation rotation={rotation} />
        <SmoothZoom />
        <ZoomControl position="bottomright" />
        {/* Added after zoom, so Leaflet puts it above. */}
        {onRotate && <RotationControls rotation={rotation} onChange={onRotate} />}
        <RegionImage
          image={image}
          onStateChange={setImageState}
          onTilesLoadingChange={setTilesLoading}
        />
        <MarkerCanvas
          image={image}
          markers={markers}
          foundIds={foundIds}
          iconSize={iconSize}
          selectedId={selected?.id}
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
            isFound={foundIds.has(selected.id)}
            onToggleFound={onToggleFound}
            iconSize={iconSize}
            rotation={rotation}
            onEdit={onEdit}
            onHideType={onHideType}
            onReport={onReport}
            interior={interior}
            onLookInside={onLookInside}
            onClose={onClose}
          />
        )}
        <div className="map-overlay">
          <MapLoading
            map={combinedState(imageState, dataState)}
            areTilesLoading={areTilesLoading}
          />
          {children}
        </div>
      </MapContainer>
    </div>
  );
}
