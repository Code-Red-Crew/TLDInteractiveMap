import { useState } from 'react';
import { MAX_RUN_NAME_LENGTH } from '../../constants/runs';
import type { Run } from '../../data/progress';
import { text } from '../../text_resources';
import type { ModeFilter } from '../../types/filters';
import { ModeSelect } from '../sidebar/ModeSelect';
import { Button } from '../ui/Button';
import { TextField } from '../ui/TextField';

interface RunFormProps {
  title: string;
  /** What the fields start with. */
  start: Pick<Run, 'name' | 'mode'>;
  saveLabel: string;
  onSave: (name: string, mode: ModeFilter) => void;
  onCancel: () => void;
}

/** Name and difficulty of a run. */
export function RunForm({ title, start, saveLabel, onSave, onCancel }: RunFormProps) {
  const [name, setName] = useState(start.name);
  const [mode, setMode] = useState(start.mode);
  const save = () => {
    if (name.trim()) onSave(name.trim(), mode);
  };

  return (
    <form
      // Enter in the name field.
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      <fieldset className="dialog-section">
        <legend>{title}</legend>
        <TextField
          label={text.runs.name}
          value={name}
          maxLength={MAX_RUN_NAME_LENGTH}
          onChange={setName}
        />
        <ModeSelect value={mode} onChange={setMode} />
        <div className="button-row">
          <Button isPrimary disabled={!name.trim()} onClick={save}>
            {saveLabel}
          </Button>
          <Button onClick={onCancel}>{text.runs.cancel}</Button>
        </div>
      </fieldset>
    </form>
  );
}
