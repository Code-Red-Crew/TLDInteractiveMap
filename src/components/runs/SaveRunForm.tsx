import { useState } from 'react';
import { MAX_RUN_NAME_LENGTH } from '../../constants/runs';
import type { Run } from '../../data/progress';
import { text } from '../../text_resources';
import { Button } from '../ui/Button';
import { TextField } from '../ui/TextField';

export interface SaveRunFormProps {
  /** What the game calls the save. */
  saveName: string;
  /** What a new run is called until the player changes it. */
  newName: string;
  /** The runs that the save already has. */
  runs: readonly Run[];
  onSwitch: (runId: string) => void;
  onCreate: (name: string) => void;
}

/** Offers the runs that a save has, and a new one with a name. */
export function SaveRunForm({ saveName, newName, runs, onSwitch, onCreate }: SaveRunFormProps) {
  const [name, setName] = useState(newName);
  const { saveRun } = text;
  const hasRun = runs.length > 0;
  const create = () => {
    if (name.trim()) onCreate(name.trim());
  };

  return (
    <form
      className="dialog-form"
      // Enter in the name field.
      onSubmit={(event) => {
        event.preventDefault();
        create();
      }}
    >
      <p>{hasRun ? saveRun.question(saveName) : saveRun.hint(saveName)}</p>
      {hasRun && (
        <div className="button-row">
          {runs.map((run) => (
            <Button key={run.id} isPrimary onClick={() => onSwitch(run.id)}>
              {saveRun.switchTo(run.name)}
            </Button>
          ))}
        </div>
      )}
      <TextField
        label={saveRun.name}
        value={name}
        maxLength={MAX_RUN_NAME_LENGTH}
        onChange={setName}
      />
      <div className="button-row">
        <Button isPrimary={!hasRun} disabled={!name.trim()} onClick={create}>
          {saveRun.create}
        </Button>
      </div>
    </form>
  );
}
