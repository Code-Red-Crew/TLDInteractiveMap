import type { Region } from '../../data/schema';
import type { MapImageState } from '../../enums/MapImageState';
import { OverviewImage } from './OverviewImage';
import { RegionTiles } from './RegionTiles';

interface RegionImageProps {
  image: Region['image'];
  // Keep these the same between renders.
  onStateChange: (state: MapImageState) => void;
  onTilesLoadingChange: (areLoading: boolean) => void;
}

/**
 * The region's map. The whole image is always there, so the map never goes blank; if the map has tiles, they
 * lie on top of it when zoomed in and sharpen it once they have loaded.
 */
export function RegionImage({ image, onStateChange, onTilesLoadingChange }: RegionImageProps) {
  return (
    <>
      <OverviewImage
        url={import.meta.env.BASE_URL + image.src}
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
