import type { SaveProblem } from '../../enums/SaveProblem';
import { SpotState } from '../../enums/SpotState';
import { text } from '../../text_resources';
import type { GameSave, SavedRegion } from '../../types/gameSave';
import { isMissing } from '../../utils/savedSpots';
import { Button } from '../ui/Button';
import { CheckboxField } from '../ui/CheckboxField';
import { FileButton } from '../ui/FileButton';

interface SaveFieldProps {
  regionName: string;
  save: GameSave | undefined;
  /** When the game wrote it, in milliseconds. */
  savedAt: number | undefined;
  /** A file is being dragged over the page. */
  isDropping: boolean;
  /** What the save says about the region. Undefined: the player was never there. */
  region: SavedRegion | undefined;
  problem: SaveProblem | undefined;
  hideMissing: boolean;
  /** How many containers are empty. */
  emptyCount: number;
  /** They stand out on the map. */
  markEmpty: boolean;
  onChoose: (file: File) => void;
  /** Reads the same file again. Left out when the browser does not allow it. */
  onRefresh?: () => void;
  onClose: () => void;
  onToggleHide: () => void;
  onToggleEmpty: () => void;
}

/** Opens a save of the game, and says what it knows about the region. */
export function SaveField({
  regionName,
  save,
  savedAt,
  isDropping,
  region,
  problem,
  hideMissing,
  emptyCount,
  markEmpty,
  onChoose,
  onRefresh,
  onClose,
  onToggleHide,
  onToggleEmpty,
}: SaveFieldProps) {
  const all = region ? [region.spots, ...region.indoors.values()] : [];
  const known = all.flatMap((spots) => [...spots.values()]);
  const here = known.filter(({ state }) => state === SpotState.Here).length;
  const summary = region
    ? text.save.counts(here, known.filter(isMissing).length)
    : text.save.notVisited(regionName);

  return (
    <fieldset className="save-field" data-dropping={isDropping}>
      <legend>{text.save.title}</legend>
      {save ? (
        <p>
          <strong>
            {text.save.name(save.name, save.mode === undefined ? undefined : text.modes[save.mode])}
          </strong>
        </p>
      ) : (
        <p>{isDropping ? text.save.dropHere : text.save.hint}</p>
      )}
      <p role="status">{problem ? text.save.problems[problem] : save && summary}</p>
      {region && (
        <>
          <CheckboxField checked={hideMissing} onChange={onToggleHide}>
            {text.save.hideMissing}
          </CheckboxField>
          <CheckboxField checked={markEmpty} onChange={onToggleEmpty}>
            {text.save.markEmpty(emptyCount)}
          </CheckboxField>
          <p>{text.save.onlyVisited}</p>
        </>
      )}
      {save && savedAt !== undefined && (
        <p>
          {text.save.savedAt(new Date(savedAt))}{' '}
          {onRefresh ? text.save.isLive : text.save.howToFollow}
        </p>
      )}
      <div className="button-row">
        {onRefresh && <Button onClick={onRefresh}>{text.save.refresh}</Button>}
        <FileButton onSelect={onChoose}>
          {!save ? text.save.open : onRefresh ? text.save.openOther : text.save.chooseAgain}
        </FileButton>
        {save && (
          <button type="button" className="text-button" onClick={onClose}>
            {text.save.close}
          </button>
        )}
      </div>
    </fieldset>
  );
}
