import { text } from '../../text_resources';
import { Dialog } from '../ui/Dialog';
import { SaveRunForm, type SaveRunFormProps } from './SaveRunForm';

interface SaveRunDialogProps {
  /** Undefined: there is nothing to ask. */
  question: SaveRunFormProps | undefined;
  onClose: () => void;
}

/** Asks in which run to open a save that is not the one of the active run. */
export function SaveRunDialog({ question, onClose }: SaveRunDialogProps) {
  const { saveRun } = text;
  return (
    <Dialog
      title={question && question.runs.length > 0 ? saveRun.titleKnown : saveRun.titleNew}
      open={question !== undefined}
      closeLabel={saveRun.cancel}
      onClose={onClose}
    >
      {/* Another file can be dropped while it is open. */}
      {question && <SaveRunForm key={question.newName} {...question} />}
    </Dialog>
  );
}
