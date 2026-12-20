import { DRAWING_COLOR_VALUES } from '../../constants/drawings';
import type { Drawing } from '../../data/progress';
import { text } from '../../text_resources';
import { Button } from '../ui/Button';
import { CheckboxField } from '../ui/CheckboxField';
import { ColorSwatch } from '../ui/ColorSwatch';

interface DrawingListProps {
  title: string;
  /** Text of the switch that shows or hides all of them. */
  showLabel: string;
  drawings: readonly Drawing[];
  visible: boolean;
  onToggleVisible: () => void;
  onEdit: (id: string) => void;
}

/**
 * The player's routes or areas in the region. Also the way to edit them without a mouse or
 * touch screen.
 */
export function DrawingList({
  title,
  showLabel,
  drawings,
  visible,
  onToggleVisible,
  onEdit,
}: DrawingListProps) {
  if (drawings.length === 0) return null;

  return (
    <fieldset className="drawing-list">
      <legend>{title}</legend>
      <CheckboxField checked={visible} onChange={onToggleVisible}>
        {showLabel}
      </CheckboxField>
      <ul>
        {drawings.map(({ id, name, color }) => (
          <li key={id}>
            <ColorSwatch color={DRAWING_COLOR_VALUES[color]} />
            <span>{name}</span>
            <Button label={text.drawings.editNamed(name)} onClick={() => onEdit(id)}>
              {text.drawings.edit}
            </Button>
          </li>
        ))}
      </ul>
    </fieldset>
  );
}
