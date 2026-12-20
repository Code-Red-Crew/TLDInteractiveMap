import { CRS } from 'leaflet';
import type { ReactNode } from 'react';
import { ImageOverlay, MapContainer } from 'react-leaflet';
import { MAX_ZOOM, MIN_ZOOM, ZOOM_SNAP } from '../../constants/map';
import type { Marker, Region } from '../../data/schema';
import { imageBounds, toLatLng } from '../../utils/coordinates';
import { RegionMarker } from './RegionMarker';

interface MapViewProps {
  image: Region['image'];
  markers: readonly Marker[];
  /** Extra map layers or panels. */
  children?: ReactNode;
}

/** Leaflet reads its options only on mount, so render this with a `key` per region. */
export function MapView({ image, markers, children }: MapViewProps) {
  const bounds = imageBounds(image);

  return (
    <MapContainer
      className="map"
      crs={CRS.Simple}
      bounds={bounds}
      maxBounds={bounds}
      zoomSnap={ZOOM_SNAP}
      minZoom={MIN_ZOOM}
      maxZoom={MAX_ZOOM}
      attributionControl={false}
    >
      <ImageOverlay url={import.meta.env.BASE_URL + image.src} bounds={bounds} />
      {markers.map((marker) => (
        <RegionMarker key={marker.id} marker={marker} position={toLatLng(marker, image)} />
      ))}
      {children}
    </MapContainer>
  );
}
