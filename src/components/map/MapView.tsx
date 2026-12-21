import { CRS, latLngBounds } from 'leaflet';
import type { ReactNode } from 'react';
import { ImageOverlay, MapContainer, ZoomControl } from 'react-leaflet';
import { MAX_ZOOM, MIN_ZOOM, PAN_MARGIN, ZOOM_SNAP } from '../../constants/map';
import type { Marker, Region } from '../../data/schema';
import type { IconSize } from '../../enums/IconSize';
import type { MarkerType } from '../../enums/MarkerType';
import type { Editor } from '../../types/editor';
import { imageBounds, toLatLng } from '../../utils/coordinates';
import { isOwnMarker } from '../../utils/ownMarkers';
import { FitToContainer } from './FitToContainer';
import { MarkerPopup } from './MarkerPopup';
import { RegionMarker } from './RegionMarker';

interface MapViewProps {
  region: Region;
  /** The markers to show. */
  markers: readonly Marker[];
  selected: Marker | undefined;
  foundIds: ReadonlySet<string>;
  iconSize: IconSize;
  /** Notes of the region, by marker id. */
  notes: Readonly<Record<string, string>>;
  onSelect: (marker: Marker) => void;
  // Keep these the same between renders; see `MarkerPopup`.
  onClose: () => void;
  onToggleFound: (regionId: string, markerId: string) => void;
  onEdit: (editor: Editor) => void;
  onHideType: (type: MarkerType) => void;
  /** Extra map layers or panels. */
  children?: ReactNode;
}

/** Leaflet reads its options only on mount, so render this with a `key` per region. */
export function MapView({
  region,
  markers,
  selected,
  foundIds,
  iconSize,
  notes,
  onSelect,
  onClose,
  onToggleFound,
  onEdit,
  onHideType,
  children,
}: MapViewProps) {
  const { image } = region;
  const bounds = imageBounds(image);

  return (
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
      <ZoomControl position="bottomright" />
      <ImageOverlay url={import.meta.env.BASE_URL + image.src} bounds={bounds} />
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
          onEdit={onEdit}
          onHideType={onHideType}
          onClose={onClose}
        />
      )}
      {children}
    </MapContainer>
  );
}
