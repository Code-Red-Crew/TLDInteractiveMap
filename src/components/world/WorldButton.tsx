import type { World } from '../../data/worldSchema';
import { text } from '../../text_resources';
import { MapPanel } from '../map/MapPanel';

interface WorldButtonProps {
  world: World;
  /** The open region, which is marked on the picture. */
  regionId: string;
  onClick: () => void;
}

/** A small picture of the island in the corner of a region's map, which leads back to the world map. */
export function WorldButton({ world, regionId, onClick }: WorldButtonProps) {
  const { smallSrc, width, height } = world.image;
  const region = world.regions.find(({ id }) => id === regionId);

  return (
    <MapPanel className="world-button">
      <button type="button" onClick={onClick}>
        <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
          <image href={import.meta.env.BASE_URL + smallSrc} width={width} height={height} />
          {region && <path d={region.outline} />}
        </svg>
        <span>{text.world.map}</span>
      </button>
    </MapPanel>
  );
}
