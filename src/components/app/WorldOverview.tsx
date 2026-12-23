import type { RegionSummary } from '../../data/regions';
import type { Connection } from '../../data/schema';
import { text } from '../../text_resources';
import { LeadsTo } from '../map/LeadsTo';

interface WorldOverviewProps {
  regions: readonly RegionSummary[];
  onOpenRegion: (regionId: string) => void;
  onOpenExit: (regionId: string, markerId: string) => void;
  onFollow: (fromRegionId: string, connection: Connection) => void;
}

/** Every region that has a map, with its exits and the regions behind them. */
export function WorldOverview({ regions, onOpenRegion, onOpenExit, onFollow }: WorldOverviewProps) {
  const openRegionIds = new Set(regions.map(({ id }) => id));

  return (
    <div className="world-overview">
      <p>{text.connections.hint}</p>
      {regions.map(({ id, name, exits }) => (
        <section key={id} className="dialog-section" aria-label={name}>
          <h3>
            <button type="button" className="text-button" onClick={() => onOpenRegion(id)}>
              {name}
            </button>
          </h3>
          <ul>
            {exits.map((exit) => (
              <li key={exit.id}>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => onOpenExit(id, exit.id)}
                >
                  {exit.name}
                </button>
                <LeadsTo
                  connections={exit.leadsTo}
                  openRegionIds={openRegionIds}
                  isCompact
                  onOpen={(connection) => onFollow(id, connection)}
                />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
