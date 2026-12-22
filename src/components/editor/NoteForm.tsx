import { useState } from 'react';
import { MAX_NOTE_LENGTH } from '../../constants/ownMarkers';
import { text } from '../../text_resources';
import { Button } from '../ui/Button';
import { TextAreaField } from '../ui/TextAreaField';

interface NoteFormProps {
  markerName: string;
  note: string;
  onSave: (note: string) => void;
}

export function NoteForm({ markerName, note, onSave }: NoteFormProps) {
  const [value, setValue] = useState(note);

  return (
    <div className="dialog-form">
      <TextAreaField
        label={text.editor.noteFor(markerName)}
        value={value}
        maxLength={MAX_NOTE_LENGTH}
        onChange={setValue}
      />
      <p>{text.editor.noteHint}</p>
      <Button isPrimary onClick={() => onSave(value)}>
        {text.editor.save}
      </Button>
    </div>
  );
}
