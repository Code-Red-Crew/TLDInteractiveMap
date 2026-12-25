import type { SaveProblem } from '../../enums/SaveProblem';
import { SpotState } from '../../enums/SpotState';
import { text } from '../../text_resources';
import type { GameSave, SavedRegion } from '../../types/gameSave';
import { isMissing } from '../../utils/savedSpots';
import { Button } from '../ui/Button';
import { CheckboxField } from '../ui/CheckboxField';
import { FileButton } from '../ui/FileButton';
import { SaveSteps } from './SaveSteps';

interface SaveFieldProps {
  regionName: string;
  save: GameSave | undefined;
  /** A file is being dragged over the page. */
  isDropping: boolean;
  /** What the save says about the region. Undefined: the player was never there. */
  region: SavedRegion | undefined;
  /** It is not yet known what the save says. */
  isLoading: boolean;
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
  isDropping,
  region,
  isLoading,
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
  // Otherwise the player has to give the file again to refresh it.
  const isLive = onRefresh !== undefined;
  const all = region ? [region.spots, ...region.indoors.values()] : [];
  const known = all.flatMap((spots) => [...spots.values()]);
  const here = known.filter(({ state }) => state === SpotState.Here).length;
  const missing = known.filter(isMissing).length;
  const unknown = isLoading ? text.save.loading : text.save.notVisited(regionName);
  const counts = region?.wasOutdoors
    ? text.save.counts(here, missing)
    : text.save.onlyInside(regionName, here, missing);
  const summary = region ? counts : unknown;

  return (
    <fieldset className="save-field">
      <legend className="visually-hidden">{text.save.title}</legend>
      {save ? (
        <p>
          <strong>
            {text.save.name(save.name, save.mode === undefined ? undefined : text.modes[save.mode])}
          </strong>
        </p>
      ) : (
        <p>{text.save.hint}</p>
      )}
      <p role="status">{problem ? text.save.problems[problem] : save && summary}</p>
      {!save && <SaveSteps />}
      {region && (
        <>
          <CheckboxField checked={hideMissing} onChange={onToggleHide}>
            {text.save.hideMissing}
          </CheckboxField>
          <CheckboxField checked={markEmpty} onChange={onToggleEmpty}>
            {text.save.markEmpty(emptyCount)}
          </CheckboxField>
          <p>{text.save.taken}</p>
          <p>{text.save.onlyVisited}</p>
        </>
      )}
      {save && (
        <p className="save-state" data-live={isLive}>
          <strong>{isLive ? text.save.isLive : text.save.isNotLive}</strong>
          {save.savedAt && <span>{text.save.savedAt(save.savedAt)}</span>}
          {save.fileName && <span>{text.save.file(save.fileName)}</span>}
        </p>
      )}
      {/* Who has a save open already chose how. A file can still be dropped. */}
      {!isLive && (!save || isDropping) && (
        <p className="save-drop" data-dropping={isDropping}>
          <strong>{text.save.dropTitle}</strong>
          {isDropping ? text.save.dropNow : text.save.dropHere}
        </p>
      )}
      <div className="button-row">
        {isLive ? (
          <Button onClick={onRefresh}>{text.save.refresh}</Button>
        ) : (
          <FileButton onSelect={onChoose}>
            {save ? text.save.chooseAgain : text.save.open}
          </FileButton>
        )}
        {save && (
          <button type="button" className="text-button" onClick={onClose}>
            {text.save.close}
          </button>
        )}
      </div>
    </fieldset>
  );
}
