import { useState } from 'react';
import { ALL_MODES } from '../../constants/modes';
import { text } from '../../text_resources';
import type { ModeFilter } from '../../types/filters';
import { Button } from '../ui/Button';
import { RunForm } from './RunForm';

interface NewRunProps {
  onCreate: (name: string, mode: ModeFilter) => void;
}

/** A button that opens the form for a new run. */
export function NewRun({ onCreate }: NewRunProps) {
  const [isOpen, setIsOpen] = useState(false);
  if (!isOpen) {
    return (
      <div className="button-row">
        <Button onClick={() => setIsOpen(true)}>{text.runs.newRun}</Button>
      </div>
    );
  }
  return (
    <RunForm
      title={text.runs.newRun}
      start={{ name: '', mode: ALL_MODES }}
      saveLabel={text.runs.create}
      onSave={onCreate}
      onCancel={() => setIsOpen(false)}
    />
  );
}
