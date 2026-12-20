import type { Run } from '../../data/progress';
import { text } from '../../text_resources';
import type { ImportProblem } from '../../enums/ImportProblem';
import type { ModeFilter } from '../../types/filters';
import { Dialog } from '../ui/Dialog';
import { NewRunForm } from './NewRunForm';
import { RunItem } from './RunItem';
import { RunsBackup } from './RunsBackup';

interface RunsDialogProps {
  open: boolean;
  runs: readonly Run[];
  onCreate: (name: string, mode: ModeFilter) => void;
  onRename: (runId: string, name: string) => void;
  onDelete: (runId: string) => void;
  onExport: () => void;
  onImport: (file: File) => Promise<number | ImportProblem>;
  onClose: () => void;
}

export function RunsDialog({
  open,
  runs,
  onCreate,
  onRename,
  onDelete,
  onExport,
  onImport,
  onClose,
}: RunsDialogProps) {
  const create = (name: string, mode: ModeFilter) => {
    onCreate(name, mode);
    onClose();
  };

  return (
    <Dialog
      title={text.runs.dialogTitle}
      open={open}
      closeLabel={text.runs.close}
      onClose={onClose}
    >
      <ul className="run-list">
        {runs.map((run) => (
          <RunItem
            key={run.id}
            run={run}
            canDelete={runs.length > 1}
            onRename={(name) => onRename(run.id, name)}
            onDelete={() => onDelete(run.id)}
          />
        ))}
      </ul>
      <NewRunForm onCreate={create} />
      <RunsBackup onExport={onExport} onImport={onImport} />
    </Dialog>
  );
}
