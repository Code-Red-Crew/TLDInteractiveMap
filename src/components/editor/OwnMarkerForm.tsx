import { useState } from 'react';
import { MAX_MARKER_NAME_LENGTH, MAX_NOTE_LENGTH } from '../../constants/ownMarkers';
import type { Marker } from '../../data/schema';
import { MarkerType } from '../../enums/MarkerType';
import { text } from '../../text_resources';
import { Button } from '../ui/Button';
import { CheckboxField } from '../ui/CheckboxField';
import { TextAreaField } from '../ui/TextAreaField';
import { TextField } from '../ui/TextField';
import { TypeSelect } from './TypeSelect';

type Details = Pick<Marker, 'name' | 'type' | 'description'>;

interface OwnMarkerFormProps {
  /** The marker to edit. Empty for a new one. */
  marker?: Marker;
  shared: boolean;
  onSave: (details: Details, shared: boolean) => void;
  onDelete?: () => void;
}

export function OwnMarkerForm({ marker, shared, onSave, onDelete }: OwnMarkerFormProps) {
  const [name, setName] = useState(marker?.name ?? '');
  const [type, setType] = useState(marker?.type ?? MarkerType.Landmark);
  const [note, setNote] = useState(marker?.description ?? '');
  const [inAllRuns, setInAllRuns] = useState(shared);

  const save = () =>
    onSave({ name: name.trim(), type, description: note.trim() || undefined }, inAllRuns);

  return (
    <div className="dialog-form">
      <TextField
        label={text.editor.name}
        value={name}
        maxLength={MAX_MARKER_NAME_LENGTH}
        onChange={setName}
      />
      <TypeSelect value={type} onChange={setType} />
      <TextAreaField
        label={text.editor.note}
        value={note}
        maxLength={MAX_NOTE_LENGTH}
        onChange={setNote}
      />
      <CheckboxField checked={inAllRuns} onChange={() => setInAllRuns(!inAllRuns)}>
        {text.editor.inAllRuns}
      </CheckboxField>
      <div className="button-row">
        <Button disabled={!name.trim()} onClick={save}>
          {text.editor.save}
        </Button>
        {onDelete && <Button onClick={onDelete}>{text.editor.delete}</Button>}
      </div>
    </div>
  );
}
