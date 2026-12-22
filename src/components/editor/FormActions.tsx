import { text } from '../../text_resources';
import { Button } from '../ui/Button';

interface FormActionsProps {
  canSave: boolean;
  onSave: () => void;
  onDelete?: () => void;
}

export function FormActions({ canSave, onSave, onDelete }: FormActionsProps) {
  return (
    <div className="button-row">
      <Button isPrimary disabled={!canSave} onClick={onSave}>
        {text.editor.save}
      </Button>
      {onDelete && <Button onClick={onDelete}>{text.editor.delete}</Button>}
    </div>
  );
}
