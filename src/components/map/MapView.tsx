import { CRS } from 'leaflet';
import { ImageOverlay, MapContainer } from 'react-leaflet';
import { MAX_ZOOM, MIN_ZOOM, ZOOM_SNAP } from '../../constants/map';
import type { Region } from '../../data/schema';
import type { MarkerCategory } from '../../enums/MarkerCategory';
import { imageBounds, toLatLng } from '../../utils/coordinates';
import { RegionMarker } from './RegionMarker';

interface MapViewProps {
  region: Region;
  visible: ReadonlySet<MarkerCategory>;
}

/** Leaflet reads its options only on mount, so render this with a `key` per region. */
export function MapView({ region, visible }: MapViewProps) {
  const { image, markers } = region;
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
      {markers
        .filter((marker) => visible.has(marker.category))
        .map((marker) => (
          <RegionMarker key={marker.id} marker={marker} position={toLatLng(marker, image)} />
        ))}
    </MapContainer>
  );
}
