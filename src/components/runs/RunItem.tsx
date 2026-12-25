import { useState } from 'react';
import { ALL_MODES } from '../../constants/modes';
import type { Run } from '../../data/progress';
import { RunItemView } from '../../enums/RunItemView';
import { text } from '../../text_resources';
import type { ModeFilter } from '../../types/filters';
import { Button } from '../ui/Button';
import { RunForm } from './RunForm';

interface RunItemProps {
  run: Run;
  /** The player is in it. */
  isCurrent: boolean;
  onOpen: () => void;
  onChange: (name: string, mode: ModeFilter) => void;
  onDelete: () => void;
}

/** The card of a run: what it is, and what can be done with it. */
export function RunItem({ run, isCurrent, onOpen, onChange, onDelete }: RunItemProps) {
  const [view, setView] = useState(RunItemView.Summary);
  const showSummary = () => setView(RunItemView.Summary);
  const mode = run.mode === ALL_MODES ? text.sidebar.allModes : text.modes[run.mode];
  const foundCount = Object.values(run.found).flat().length;

  if (view === RunItemView.Editing) {
    return (
      <li>
        <RunForm
          title={text.runs.editNamed(run.name)}
          start={run}
          saveLabel={text.runs.save}
          onSave={(name, newMode) => {
            onChange(name, newMode);
            showSummary();
          }}
          onCancel={showSummary}
        />
      </li>
    );
  }

  return (
    <li aria-current={isCurrent || undefined}>
      <h3>
        {run.name}
        {isCurrent && <span className="run-current">{text.runs.current}</span>}
      </h3>
      <p>{text.runs.summary(mode, foundCount, run.saveSeed !== undefined)}</p>
      {view === RunItemView.Deleting ? (
        <div role="alert" className="run-question">
          <p>{text.runs.confirmDelete(run.name)}</p>
          <div className="button-row">
            <Button isPrimary onClick={onDelete}>
              {text.runs.confirm}
            </Button>
            <Button onClick={showSummary}>{text.runs.keep}</Button>
          </div>
        </div>
      ) : (
        <div className="button-row">
          {!isCurrent && (
            <Button isPrimary label={text.runs.openNamed(run.name)} onClick={onOpen}>
              {text.runs.open}
            </Button>
          )}
          <Button
            label={text.runs.editNamed(run.name)}
            onClick={() => setView(RunItemView.Editing)}
          >
            {text.runs.edit}
          </Button>
          <Button
            label={text.runs.deleteNamed(run.name)}
            onClick={() => setView(RunItemView.Deleting)}
          >
            {text.runs.delete}
          </Button>
        </div>
      )}
    </li>
  );
}
