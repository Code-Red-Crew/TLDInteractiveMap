import { CRS, latLngBounds } from 'leaflet';
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { MapContainer, ZoomControl } from 'react-leaflet';
import { MAX_ZOOM, MIN_ZOOM, PAN_MARGIN, ZOOM_SNAP } from '../../constants/map';
import { ICON_PIXELS } from '../../constants/markers';
import type { Marker, Region } from '../../data/schema';
import type { IconSize } from '../../enums/IconSize';
import type { MarkerType } from '../../enums/MarkerType';
import type { Editor } from '../../types/editor';
import { imageBounds, toLatLng } from '../../utils/coordinates';
import { isOwnMarker } from '../../utils/ownMarkers';
import { FitToContainer } from './FitToContainer';
import { MapRotation } from './MapRotation';
import { MarkerPopup } from './MarkerPopup';
import { RegionImage } from './RegionImage';
import { RegionMarker } from './RegionMarker';
import { RotationControls } from './RotationControls';

interface MapViewProps {
  region: Region;
  /** The markers to show. */
  markers: readonly Marker[];
  selected: Marker | undefined;
  foundIds: ReadonlySet<string>;
  iconSize: IconSize;
  /** Notes of the region, by marker id. */
  notes: Readonly<Record<string, string>>;
  /** Degrees the map is turned clockwise. */
  rotation: number;
  onRotate: (rotation: number) => void;
  onSelect: (marker: Marker) => void;
  // Keep these the same between renders; see `MarkerPopup`.
  onClose: () => void;
  onToggleFound: (regionId: string, markerId: string) => void;
  onEdit: (editor: Editor) => void;
  onHideType: (type: MarkerType) => void;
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
  markers,
  selected,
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
  children,
}: MapViewProps) {
  const { image } = region;
  const bounds = imageBounds(image);
  const frame = useRef<HTMLDivElement>(null);

  // Read by the CSS that turns the map and keeps its markers and popups upright.
  useLayoutEffect(() => {
    frame.current?.style.setProperty('--map-rotation', `${rotation}deg`);
    frame.current?.style.setProperty('--marker-icon-pixels', `${ICON_PIXELS[iconSize]}px`);
  }, [rotation, iconSize]);

  return (
    <div ref={frame} className="map-frame">
      <MapContainer
        className="map"
        crs={CRS.Simple}
        bounds={bounds}
        maxBounds={latLngBounds(bounds).pad(PAN_MARGIN)}
        zoomSnap={ZOOM_SNAP}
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
        <ZoomControl position="bottomright" />
        {/* Added after zoom, so Leaflet puts it above. */}
        <RotationControls rotation={rotation} onChange={onRotate} />
        <RegionImage image={image} />
        {markers.map((marker) => (
          <RegionMarker
            key={marker.id}
            name={marker.name}
            type={marker.type}
            position={toLatLng(marker, image)}
            size={iconSize}
            isOwn={isOwnMarker(marker)}
            isFound={foundIds.has(marker.id)}
            isSelected={marker.id === selected?.id}
            onSelect={() => onSelect(marker)}
          />
        ))}
        {selected && (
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
            onClose={onClose}
          />
        )}
        <div className="map-overlay">{children}</div>
      </MapContainer>
    </div>
  );
}
