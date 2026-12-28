import { MIN_ROUTE_POINTS } from '../../constants/routes';
import { TrailLook } from '../../enums/TrailLook';
import { workshopText as text } from '../../text_resources/workshop';
import type { Trail } from '../../utils/trails';
import type { EditableLine } from '../../utils/workshopObjects';
import { Button } from '../ui/Button';
import { SelectField } from '../ui/SelectField';

const looks = Object.values(TrailLook).map((id) => ({ id, name: text.trailLooks[id] }));

interface TrailPanelProps {
  trails: readonly Trail[];
  nameOf: (key: string) => string;
  open: { trail: Trail; line: EditableLine; isNew: boolean } | undefined;
  /** A press on the map adds a point to the open trail. */
  isAdding: boolean;
  /** A point of the open trail is chosen. */
  hasPoint: boolean;
  /** The map is drawn with the trails as they are now. */
  isSettled: boolean;
  /** What a cut at the chosen spot does. Undefined when there is nothing to cut. */
  cut: { isPiece: boolean; onCut: () => void } | undefined;
  onOpen: (key: string) => void;
  onNew: () => void;
  onChangeLook: (look: TrailLook) => void;
  onToggleAdding: () => void;
  onRemovePoint: () => void;
  onRemove: () => void;
  onReset: () => void;
}

/** The trails that are drawn into the map, and what can be done with the open one. */
export function TrailPanel({
  trails,
  nameOf,
  open,
  isAdding,
  hasPoint,
  isSettled,
  cut,
  onOpen,
  onNew,
  onChangeLook,
  onToggleAdding,
  onRemovePoint,
  onRemove,
  onReset,
}: TrailPanelProps) {
  return (
    <>
      <p>{text.trailsHint}</p>
      <p role="status">{isSettled ? text.trailsDrawn : text.trailsChanging}</p>
      {open && (
        <div className="workshop-form">
          <h3>{nameOf(open.trail.key)}</h3>
          <SelectField
            label={text.trailLook}
            options={looks}
            value={open.trail.look}
            onChange={onChangeLook}
          />
          {open.line.points.length < MIN_ROUTE_POINTS && <p role="status">{text.shortTrail}</p>}
          <Button onClick={onToggleAdding}>{isAdding ? text.stopAdding : text.addPoints}</Button>
          <Button
            disabled={!hasPoint || open.line.points.length <= MIN_ROUTE_POINTS}
            onClick={onRemovePoint}
          >
            {text.removePoint}
          </Button>
          {!cut && <p>{text.cutHint}</p>}
          <Button disabled={!cut} onClick={() => cut?.onCut()}>
            {cut?.isPiece ? text.cutPiece : text.cutTrail}
          </Button>
          <Button onClick={onRemove}>{text.removeTrail}</Button>
          {open.trail.isEdited && !open.isNew && (
            <Button onClick={onReset}>{text.resetTrail}</Button>
          )}
        </div>
      )}
      <Button onClick={onNew}>{text.newTrail}</Button>
      {trails.length === 0 && <p>{text.noTrails}</p>}
      <ul className="workshop-changes" aria-label={text.trails}>
        {trails.map(({ key, look }) => (
          <li key={key}>
            <button
              type="button"
              aria-pressed={key === open?.trail.key}
              onClick={() => onOpen(key)}
            >
              {nameOf(key)}
              <small>{text.trailLooks[look]}</small>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
