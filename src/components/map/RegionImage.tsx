import { ImageOverlay } from 'react-leaflet';
import type { Region } from '../../data/schema';
import { imageBounds } from '../../utils/coordinates';
import { RegionTiles } from './RegionTiles';

interface RegionImageProps {
  image: Region['image'];
}

/**
 * The region's map. The whole image is always there, so the map never goes blank; if the map has tiles, they
 * lie on top of it when zoomed in and sharpen it once they have loaded.
 */
export function RegionImage({ image }: RegionImageProps) {
  return (
    <>
      {/* In the tile pane, under the tiles: Leaflet puts image overlays above tiles otherwise. */}
      <ImageOverlay
        url={import.meta.env.BASE_URL + image.src}
        bounds={imageBounds(image)}
        pane="tilePane"
      />
      {image.tiles && <RegionTiles grid={image.tiles} width={image.width} height={image.height} />}
    </>
  );
}
