import { useState } from 'react';
import { ImageOverlay, useMap, useMapEvent } from 'react-leaflet';
import { TILES_MIN_ZOOM } from '../../constants/map';
import type { Region } from '../../data/schema';
import { imageBounds } from '../../utils/coordinates';
import { RegionTiles } from './RegionTiles';

interface RegionImageProps {
  image: Region['image'];
}

/** The region's map: the whole image when zoomed out, its tiles (if it has any) when zoomed in. */
export function RegionImage({ image }: RegionImageProps) {
  const map = useMap();
  const [zoom, setZoom] = useState(() => map.getZoom());
  useMapEvent('zoomend', () => setZoom(map.getZoom()));

  if (image.tiles && zoom >= TILES_MIN_ZOOM) {
    return <RegionTiles grid={image.tiles} width={image.width} height={image.height} />;
  }
  return <ImageOverlay url={import.meta.env.BASE_URL + image.src} bounds={imageBounds(image)} />;
}
