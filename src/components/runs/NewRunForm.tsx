import { useState } from 'react';
import { ALL_MODES } from '../../constants/modes';
import { MAX_RUN_NAME_LENGTH } from '../../constants/runs';
import { text } from '../../text_resources';
import type { ModeFilter } from '../../types/filters';
import { ModeSelect } from '../sidebar/ModeSelect';
import { Button } from '../ui/Button';
import { TextField } from '../ui/TextField';

interface NewRunFormProps {
  onCreate: (name: string, mode: ModeFilter) => void;
}

export function NewRunForm({ onCreate }: NewRunFormProps) {
  const [name, setName] = useState('');
  const [mode, setMode] = useState<ModeFilter>(ALL_MODES);

  return (
    <fieldset className="dialog-section">
      <legend>{text.runs.newRun}</legend>
      <TextField
        label={text.runs.name}
        value={name}
        maxLength={MAX_RUN_NAME_LENGTH}
        onChange={setName}
      />
      <ModeSelect value={mode} onChange={setMode} />
      <Button isPrimary disabled={!name.trim()} onClick={() => onCreate(name.trim(), mode)}>
        {text.runs.create}
      </Button>
    </fieldset>
  );
}
