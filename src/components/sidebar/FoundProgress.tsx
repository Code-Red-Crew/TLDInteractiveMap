import { text } from '../../text_resources';
import { Button } from '../ui/Button';
import { CheckboxField } from '../ui/CheckboxField';

interface FoundProgressProps {
  regionName: string;
  foundCount: number;
  totalCount: number;
  isSaved: boolean;
  hideFound: boolean;
  onToggleHide: () => void;
  onReset: () => void;
}

export function FoundProgress({
  regionName,
  foundCount,
  totalCount,
  isSaved,
  hideFound,
  onToggleHide,
  onReset,
}: FoundProgressProps) {
  const reset = () => {
    if (window.confirm(text.found.confirmReset(regionName))) onReset();
  };

  return (
    <section className="found-progress">
      <div>
        {text.found.progress(foundCount, totalCount)}
        <Button disabled={foundCount === 0} onClick={reset}>
          {text.found.reset}
        </Button>
      </div>
      <CheckboxField checked={hideFound} onChange={onToggleHide}>
        {text.found.hide}
      </CheckboxField>
      <p role="status">{!isSaved && text.found.notSaved}</p>
    </section>
  );
}
