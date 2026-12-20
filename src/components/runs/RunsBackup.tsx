import { useState } from 'react';
import type { ImportProblem } from '../../enums/ImportProblem';
import { text } from '../../text_resources';
import { Button } from '../ui/Button';
import { FileButton } from '../ui/FileButton';

interface RunsBackupProps {
  onExport: () => void;
  onImport: (file: File) => Promise<number | ImportProblem>;
}

export function RunsBackup({ onExport, onImport }: RunsBackupProps) {
  const [message, setMessage] = useState('');

  const importFile = async (file: File) => {
    const result = await onImport(file);
    setMessage(
      typeof result === 'number' ? text.backup.imported(result) : text.backup.problems[result],
    );
  };

  return (
    <fieldset className="dialog-section">
      <legend>{text.backup.title}</legend>
      <p>{text.backup.hint}</p>
      <div className="button-row">
        <Button onClick={onExport}>{text.backup.export}</Button>
        <FileButton accept=".json" onSelect={importFile}>
          {text.backup.import}
        </FileButton>
      </div>
      <p role="status">{message}</p>
    </fieldset>
  );
}
