import { useState } from 'react';
import { DRAWING_COLORS, MAX_DRAWING_NAME_LENGTH } from '../../constants/drawings';
import type { Drawing } from '../../data/progress';
import type { DrawingColor } from '../../enums/DrawingColor';
import { text } from '../../text_resources';
import { CheckboxField } from '../ui/CheckboxField';
import { SelectField } from '../ui/SelectField';
import { TextField } from '../ui/TextField';
import { FormActions } from './FormActions';

export type DrawingDetails = Pick<Drawing, 'name' | 'color'>;

interface DrawingFormProps {
  /** The route or area to edit. Empty for a new one. */
  drawing?: Drawing;
  shared: boolean;
  /** Colour of a new one. */
  defaultColor: DrawingColor;
  onSave: (details: DrawingDetails, shared: boolean) => void;
  onDelete?: () => void;
}

export function DrawingForm({ drawing, shared, defaultColor, onSave, onDelete }: DrawingFormProps) {
  const [name, setName] = useState(drawing?.name ?? '');
  const [color, setColor] = useState(drawing?.color ?? defaultColor);
  const [inAllRuns, setInAllRuns] = useState(shared);

  return (
    <div className="dialog-form">
      <TextField
        label={text.editor.name}
        value={name}
        maxLength={MAX_DRAWING_NAME_LENGTH}
        onChange={setName}
      />
      <SelectField
        label={text.drawings.color}
        options={DRAWING_COLORS.map((id) => ({ id, name: text.drawings.colors[id] }))}
        value={color}
        onChange={setColor}
      />
      <CheckboxField checked={inAllRuns} onChange={() => setInAllRuns(!inAllRuns)}>
        {text.editor.inAllRuns}
      </CheckboxField>
      <FormActions
        canSave={name.trim() !== ''}
        onSave={() => onSave({ name: name.trim(), color }, inAllRuns)}
        onDelete={onDelete}
      />
    </div>
  );
}
