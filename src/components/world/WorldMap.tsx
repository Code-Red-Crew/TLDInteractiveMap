import type { MouseEvent } from 'react';
import { WORLD_EXIT_RADIUS, WORLD_NAME_LINE } from '../../constants/world';
import type { RegionSummary } from '../../data/regions';
import type { World } from '../../data/worldSchema';
import { text } from '../../text_resources';
import type { OwnedExpansions } from '../../utils/ownedExpansions';
import { selectionSearch } from '../../utils/selection';
import { twoLines } from '../../utils/twoLines';

interface WorldMapProps {
  world: World;
  regions: readonly Pick<RegionSummary, 'id' | 'name' | 'exits'>[];
  /** Regions of the other expansions are pale. */
  owned: OwnedExpansions;
  onOpen: (regionId: string, markerId?: string) => void;
}

/** The regions next to each other, with the ways between them. Each region and exit is a link to its map. */
export function WorldMap({ world, regions, owned, onOpen }: WorldMapProps) {
  const { src, width, height } = world.image;
  const regionWithId = new Map(regions.map((region) => [region.id, region]));

  const linkTo = (regionId: string, markerId?: string) => ({
    href: selectionSearch(regionId, markerId),
    onClick: (event: MouseEvent) => {
      // The browser opens a new tab or window for these.
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      onOpen(regionId, markerId);
    },
  });

  return (
    <svg
      className="world-map"
      viewBox={`0 0 ${width} ${height}`}
      role="group"
      aria-label={text.world.map}
    >
      <image href={import.meta.env.BASE_URL + src} width={width} height={height} />
      {world.regions.map(({ id, outline, label, isSmall, expansion }) => {
        const name = regionWithId.get(id)?.name ?? id;
        const lines = twoLines(name);
        const lineHeight = isSmall ? WORLD_NAME_LINE.small : WORLD_NAME_LINE.usual;
        return (
          <a
            key={id}
            className="world-region"
            data-pale={expansion && !owned.has(expansion)}
            aria-label={name}
            {...linkTo(id)}
          >
            <path d={outline} />
            {lines.map((line, i) => (
              <text
                key={line}
                x={label.x}
                y={label.y + (i - (lines.length - 1) / 2) * lineHeight}
                fontSize={lineHeight}
              >
                {line}
              </text>
            ))}
          </a>
        );
      })}
      {/* The list below the map has the same exits, for keyboards and screen readers. */}
      <g aria-hidden="true">
        {world.ways.map(({ path, isPassage, ends }) => (
          <g key={path} className="world-way" data-passage={isPassage}>
            <path className="world-way-halo" d={path} />
            <path d={path} />
            {ends.map(({ region, marker, x, y }) => (
              <a key={`${region}/${marker}`} tabIndex={-1} {...linkTo(region, marker)}>
                <title>
                  {regionWithId.get(region)?.exits.find(({ id }) => id === marker)?.name}
                </title>
                <circle className="world-exit-target" cx={x} cy={y} r={WORLD_EXIT_RADIUS.target} />
                <circle cx={x} cy={y} r={WORLD_EXIT_RADIUS.dot} />
              </a>
            ))}
          </g>
        ))}
      </g>
    </svg>
  );
}
