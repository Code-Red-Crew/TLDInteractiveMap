import type { RegionSummary } from '../../data/regions';
import { OfflineState } from '../../enums/OfflineState';
import type { OfflineMap } from '../../hooks/useOfflineMaps';
import { text } from '../../text_resources';
import { Button } from '../ui/Button';

interface OfflineMapListProps {
  regions: readonly RegionSummary[];
  /** By region id. */
  maps: ReadonlyMap<string, OfflineMap>;
  onSave: (region: RegionSummary) => void;
  onSaveAll: (regions: readonly RegionSummary[]) => void;
  onRemove: (region: RegionSummary) => void;
}

/** Lets the player choose the maps that are stored for use without internet. */
export function OfflineMapList({
  regions,
  maps,
  onSave,
  onSaveAll,
  onRemove,
}: OfflineMapListProps) {
  const stateOf = ({ id }: RegionSummary) => maps.get(id)?.state ?? OfflineState.NotSaved;
  const unsaved = regions.filter((region) => stateOf(region) !== OfflineState.Saved);
  const isSaving = unsaved.some((region) => stateOf(region) === OfflineState.Saving);

  return (
    <div className="dialog-form">
      <p>{text.offlineMaps.hint}</p>
      {unsaved.length > 0 && (
        <Button isPrimary disabled={isSaving} onClick={() => onSaveAll(unsaved)}>
          {text.offlineMaps.saveAll(unsaved.reduce((sum, { bytes }) => sum + bytes, 0))}
        </Button>
      )}
      <ul className="run-list">
        {regions.map((region) => {
          const state = stateOf(region);
          const part = maps.get(region.id)?.part ?? 0;
          const isSaved = state === OfflineState.Saved;
          return (
            <li key={region.id}>
              <h3>{region.name}</h3>
              <p>{text.offlineMaps.states[state](region.bytes, part)}</p>
              <div className="button-row">
                <Button
                  label={
                    isSaved
                      ? text.offlineMaps.removeNamed(region.name)
                      : text.offlineMaps.saveNamed(region.name)
                  }
                  disabled={state === OfflineState.Saving}
                  onClick={() => (isSaved ? onRemove(region) : onSave(region))}
                >
                  {isSaved ? text.offlineMaps.remove : text.offlineMaps.save}
                </Button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
