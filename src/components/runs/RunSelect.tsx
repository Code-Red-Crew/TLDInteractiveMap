import type { Run } from '../../data/progress';
import { text } from '../../text_resources';
import { Button } from '../ui/Button';
import { SelectField } from '../ui/SelectField';

interface RunSelectProps {
  runs: readonly Run[];
  selectedId: string;
  onSelect: (runId: string) => void;
  onManage: () => void;
}

export function RunSelect({ runs, selectedId, onSelect, onManage }: RunSelectProps) {
  return (
    <div className="run-select">
      <SelectField label={text.runs.label} options={runs} value={selectedId} onChange={onSelect} />
      <Button onClick={onManage}>{text.runs.manage}</Button>
    </div>
  );
}
