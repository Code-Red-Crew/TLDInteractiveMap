import { useState } from 'react';
import { ALL_MODES } from '../../constants/modes';
import { MAX_RUN_NAME_LENGTH } from '../../constants/runs';
import type { Run } from '../../data/progress';
import { text } from '../../text_resources';
import { Button } from '../ui/Button';
import { TextField } from '../ui/TextField';

interface RunItemProps {
  run: Run;
  canDelete: boolean;
  onRename: (name: string) => void;
  onDelete: () => void;
}

export function RunItem({ run, canDelete, onRename, onDelete }: RunItemProps) {
  // May be empty while typing. The run keeps its last usable name until then.
  const [name, setName] = useState(run.name);
  const mode = run.mode === ALL_MODES ? text.sidebar.allModes : text.modes[run.mode];
  const foundCount = Object.values(run.found).flat().length;

  const rename = (value: string) => {
    setName(value);
    if (value.trim()) onRename(value.trim());
  };

  const confirmDelete = () => {
    if (window.confirm(text.runs.confirmDelete(run.name))) onDelete();
  };

  return (
    <li>
      <TextField
        label={text.runs.name}
        value={name}
        maxLength={MAX_RUN_NAME_LENGTH}
        onChange={rename}
      />
      <Button disabled={!canDelete} label={text.runs.deleteNamed(run.name)} onClick={confirmDelete}>
        {text.runs.delete}
      </Button>
      <p>{text.runs.summary(mode, foundCount)}</p>
    </li>
  );
}
