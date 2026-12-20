import { useState } from 'react';
import { MAX_ROUTE_NAME_LENGTH, ROUTE_COLORS } from '../../constants/routes';
import type { Route } from '../../data/progress';
import { RouteColor } from '../../enums/RouteColor';
import { text } from '../../text_resources';
import { CheckboxField } from '../ui/CheckboxField';
import { SelectField } from '../ui/SelectField';
import { TextField } from '../ui/TextField';
import { FormActions } from './FormActions';

type Details = Pick<Route, 'name' | 'color'>;

interface RouteFormProps {
  /** The route to edit. Empty for a new one. */
  route?: Route;
  shared: boolean;
  onSave: (details: Details, shared: boolean) => void;
  onDelete?: () => void;
}

export function RouteForm({ route, shared, onSave, onDelete }: RouteFormProps) {
  const [name, setName] = useState(route?.name ?? '');
  const [color, setColor] = useState(route?.color ?? RouteColor.Red);
  const [inAllRuns, setInAllRuns] = useState(shared);

  return (
    <div className="dialog-form">
      <TextField
        label={text.editor.name}
        value={name}
        maxLength={MAX_ROUTE_NAME_LENGTH}
        onChange={setName}
      />
      <SelectField
        label={text.routes.color}
        options={ROUTE_COLORS.map((id) => ({ id, name: text.routes.colors[id] }))}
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
