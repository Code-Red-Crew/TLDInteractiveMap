import type { RegionSummary } from '../../data/regions';
import { OfflineState } from '../../enums/OfflineState';
import type { OfflineMap } from '../../hooks/useOfflineMaps';
import { text } from '../../text_resources';
import { Button } from '../ui/Button';

interface OfflineMapListProps {
  regions: readonly RegionSummary[];
  /** By region id. A region that is not in it cannot be saved yet. */
  maps: ReadonlyMap<string, OfflineMap>;
  onSave: (region: RegionSummary) => void;
  onRemove: (region: RegionSummary) => void;
}

/** Lets the player choose the maps that are stored for use without internet. */
export function OfflineMapList({ regions, maps, onSave, onRemove }: OfflineMapListProps) {
  return (
    <div className="dialog-form">
      <p>{text.offline.hint}</p>
      <ul className="run-list">
        {regions.map((region) => {
          const { state, part } = maps.get(region.id) ?? { state: OfflineState.NotSaved, part: 0 };
          const isSaved = state === OfflineState.Saved;
          return (
            <li key={region.id}>
              <span>{region.name}</span>
              <Button
                label={
                  isSaved
                    ? text.offline.removeNamed(region.name)
                    : text.offline.saveNamed(region.name)
                }
                disabled={state === OfflineState.Saving || !maps.has(region.id)}
                onClick={() => (isSaved ? onRemove(region) : onSave(region))}
              >
                {isSaved ? text.offline.remove : text.offline.save}
              </Button>
              <p>{text.offline.states[state](region.bytes, part)}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
