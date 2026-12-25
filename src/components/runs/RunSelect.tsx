import { EXPLORE_RUN_ID } from '../../constants/runs';
import type { Run } from '../../data/progress';
import { text } from '../../text_resources';
import { isExploreRun } from '../../utils/runs';
import { SelectField } from '../ui/SelectField';

interface RunSelectProps {
  runs: readonly Run[];
  selectedId: string;
  /** Difficulty of the current run, shown after its name. */
  modeName: string;
  onSelect: (runId: string) => void;
  onManage: () => void;
}

/** One line: the current run, and a link to manage them all. */
export function RunSelect({ runs, selectedId, modeName, onSelect, onManage }: RunSelectProps) {
  const options = [
    ...runs.filter((run) => !isExploreRun(run)),
    { id: EXPLORE_RUN_ID, name: text.explore.name },
  ];
  return (
    <div className="run-select">
      <SelectField
        label={text.runs.label}
        options={options}
        value={selectedId}
        onChange={onSelect}
      />
      <span className="run-mode">{text.runs.mode(modeName)}</span>
      <button type="button" className="text-button" onClick={onManage}>
        {text.runs.manage}
      </button>
    </div>
  );
}
