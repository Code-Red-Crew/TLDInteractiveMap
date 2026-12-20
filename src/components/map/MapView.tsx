import { CRS, latLngBounds } from 'leaflet';
import type { ReactNode } from 'react';
import { ImageOverlay, MapContainer } from 'react-leaflet';
import { MAX_ZOOM, MIN_ZOOM, PAN_MARGIN, ZOOM_SNAP } from '../../constants/map';
import type { Marker, Region } from '../../data/schema';
import { imageBounds, toLatLng } from '../../utils/coordinates';
import { MarkerPopup } from './MarkerPopup';
import { RegionMarker } from './RegionMarker';

interface MapViewProps {
  image: Region['image'];
  markers: readonly Marker[];
  selected: Marker | undefined;
  onSelect: (marker: Marker) => void;
  /** Closes the popup. Keep it the same between renders; see `MarkerPopup`. */
  onClose: () => void;
  /** Extra map layers or panels. */
  children?: ReactNode;
}

/** Leaflet reads its options only on mount, so render this with a `key` per region. */
export function MapView({ image, markers, selected, onSelect, onClose, children }: MapViewProps) {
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
      // Otherwise a closed popup stays on screen as an empty bubble while it fades.
      fadeAnimation={false}
    >
      <ImageOverlay url={import.meta.env.BASE_URL + image.src} bounds={bounds} />
      {markers.map((marker) => (
        <RegionMarker
          key={marker.id}
          type={marker.type}
          position={toLatLng(marker, image)}
          onSelect={() => onSelect(marker)}
        />
      ))}
      {selected && (
        <MarkerPopup key={selected.id} marker={selected} image={image} onClose={onClose} />
      )}
      {children}
    </MapContainer>
  );
}
