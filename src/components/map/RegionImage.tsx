import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import type { Region } from '../../data/schema';
import type { LoadState } from '../../enums/LoadState';
import { OverviewImage } from './OverviewImage';
import { RegionTiles } from './RegionTiles';

interface RegionImageProps {
  image: Region['image'];
  showHeights: boolean;
  // Keep these the same between renders.
  onStateChange: (state: LoadState) => void;
  onTilesLoadingChange: (areLoading: boolean) => void;
}

/**
 * The region's map. The whole image is always there, so the map never goes blank; if the map has tiles, they
 * lie on top of it when zoomed in and sharpen it once they have loaded.
 */
export function RegionImage({
  image,
  showHeights,
  onStateChange,
  onTilesLoadingChange,
}: RegionImageProps) {
  const map = useMap();
  const { heights } = image;
  const tileBackground = showHeights ? heights?.src : undefined;

  // Behind each see-through tile, see global.css. So the tiles do not load again to change it.
  useEffect(() => {
    const { style } = map.getContainer();
    if (!tileBackground) return;
    const url = new URL(import.meta.env.BASE_URL + tileBackground, document.baseURI).href;
    style.setProperty('--map-heights', `url("${url}")`);
    return () => {
      style.removeProperty('--map-heights');
    };
  }, [map, tileBackground]);

  return (
    <>
      <OverviewImage
        url={import.meta.env.BASE_URL + (heights && !showHeights ? heights.plainMap : image.src)}
        width={image.width}
        height={image.height}
        onStateChange={onStateChange}
      />
      {image.tiles && (
        <RegionTiles
          grid={image.tiles}
          width={image.width}
          height={image.height}
          onLoadingChange={onTilesLoadingChange}
        />
      )}
    </>
  );
}
