import type { Run } from '../../data/progress';
import { text } from '../../text_resources';
import { Button } from '../ui/Button';
import { Dialog } from '../ui/Dialog';

interface SaveRunDialogProps {
  /** What the game calls the save. */
  saveName: string;
  /** The runs that the save already has. */
  runs: readonly Run[];
  onSwitch: (runId: string) => void;
  onCreate: () => void;
  onClose: () => void;
}

/** Asks in which run to open a save that already has one. */
export function SaveRunDialog({ saveName, runs, onSwitch, onCreate, onClose }: SaveRunDialogProps) {
  const { saveRun } = text;
  return (
    <Dialog
      title={saveRun.title}
      open={runs.length > 0}
      closeLabel={saveRun.cancel}
      onClose={onClose}
    >
      <div className="dialog-form">
        <p>{saveRun.question(saveName)}</p>
        <div className="button-row">
          {runs.map(({ id, name }) => (
            <Button key={id} isPrimary onClick={() => onSwitch(id)}>
              {saveRun.switchTo(name)}
            </Button>
          ))}
          <Button onClick={onCreate}>{saveRun.create}</Button>
        </div>
      </div>
    </Dialog>
  );
}
