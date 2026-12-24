import type { SaveProblem } from '../../enums/SaveProblem';
import { SpotState } from '../../enums/SpotState';
import { text } from '../../text_resources';
import type { GameSave, SavedRegion } from '../../types/gameSave';
import { isMissing } from '../../utils/savedSpots';
import { CheckboxField } from '../ui/CheckboxField';
import { FileButton } from '../ui/FileButton';

interface SaveFieldProps {
  regionName: string;
  save: GameSave | undefined;
  /** What the save says about the region. Undefined: the player was never there. */
  region: SavedRegion | undefined;
  problem: SaveProblem | undefined;
  hideMissing: boolean;
  /** How many containers are empty. */
  emptyCount: number;
  /** They stand out on the map. */
  markEmpty: boolean;
  onOpen: (file: File) => void;
  onClose: () => void;
  onToggleHide: () => void;
  onToggleEmpty: () => void;
}

/** Opens a save of the game, and says what it knows about the region. */
export function SaveField({
  regionName,
  save,
  region,
  problem,
  hideMissing,
  emptyCount,
  markEmpty,
  onOpen,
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
    <fieldset className="save-field">
      <legend>{text.save.title}</legend>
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
      <div className="button-row">
        <FileButton onSelect={onOpen}>{save ? text.save.openOther : text.save.open}</FileButton>
        {save && (
          <button type="button" className="text-button" onClick={onClose}>
            {text.save.close}
          </button>
        )}
      </div>
    </fieldset>
  );
}
