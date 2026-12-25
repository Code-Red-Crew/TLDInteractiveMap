import type { Run } from '../../data/progress';
import { text } from '../../text_resources';
import type { ModeFilter } from '../../types/filters';
import { Dialog } from '../ui/Dialog';
import { EXPLORE_RUN_ID } from '../../constants/runs';
import { isExploreRun } from '../../utils/runs';
import { ExploreItem } from './ExploreItem';
import { NewRun } from './NewRun';
import { RunItem } from './RunItem';

interface RunsDialogProps {
  open: boolean;
  runs: readonly Run[];
  activeRunId: string;
  onOpenRun: (runId: string) => void;
  onCreate: (name: string, mode: ModeFilter) => void;
  onChange: (runId: string, changes: Pick<Run, 'name' | 'mode'>) => void;
  onDelete: (runId: string) => void;
  onClose: () => void;
}

export function RunsDialog({
  open,
  runs,
  activeRunId,
  onOpenRun,
  onCreate,
  onChange,
  onDelete,
  onClose,
}: RunsDialogProps) {
  const openRun = (runId: string) => {
    onOpenRun(runId);
    onClose();
  };
  const own = runs.filter((run) => !isExploreRun(run));

  return (
    <Dialog
      title={text.runs.dialogTitle}
      open={open}
      closeLabel={text.runs.close}
      onClose={onClose}
    >
      <ul className="run-list">
        {own.map((run) => (
          <RunItem
            key={run.id}
            run={run}
            isCurrent={run.id === activeRunId}
            onOpen={() => openRun(run.id)}
            onChange={(name, mode) => onChange(run.id, { name, mode })}
            onDelete={() => onDelete(run.id)}
          />
        ))}
        <ExploreItem
          isCurrent={activeRunId === EXPLORE_RUN_ID}
          onOpen={() => openRun(EXPLORE_RUN_ID)}
        />
      </ul>
      <NewRun
        onCreate={(name, mode) => {
          onCreate(name, mode);
          onClose();
        }}
      />
    </Dialog>
  );
}
