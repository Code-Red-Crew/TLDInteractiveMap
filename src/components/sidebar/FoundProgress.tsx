import { MAX_TALLY_MARKS } from '../../constants/progress';
import { text } from '../../text_resources';
import { TallyMarks } from '../ui/TallyMarks';
import { CheckboxField } from '../ui/CheckboxField';

interface FoundProgressProps {
  /** The region or building the numbers are about. */
  placeName: string;
  foundCount: number;
  totalCount: number;
  isSaved: boolean;
  hideFound: boolean;
  onToggleHide: () => void;
  onReset: () => void;
}

export function FoundProgress({
  placeName,
  foundCount,
  totalCount,
  isSaved,
  hideFound,
  onToggleHide,
  onReset,
}: FoundProgressProps) {
  const reset = () => {
    if (window.confirm(text.found.confirmReset(placeName))) onReset();
  };

  return (
    <section className="found-progress">
      <div>
        {/* The large figures are for the eye; screen readers get the sentence. */}
        <p className="visually-hidden">{text.found.progress(foundCount, totalCount)}</p>
        <p className="found-count" aria-hidden="true">
          <strong>{text.found.bigCount(foundCount)}</strong>
          {text.found.ofTotal(totalCount)}
        </p>
        <button type="button" className="text-button" disabled={foundCount === 0} onClick={reset}>
          {text.found.reset}
        </button>
      </div>
      <TallyMarks filled={foundCount} total={totalCount} max={MAX_TALLY_MARKS} />
      <CheckboxField checked={hideFound} onChange={onToggleHide}>
        {text.found.hide}
      </CheckboxField>
      <p role="status">{!isSaved && text.found.notSaved}</p>
    </section>
  );
}
