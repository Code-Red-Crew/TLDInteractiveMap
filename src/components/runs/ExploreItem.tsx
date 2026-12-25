import { text } from '../../text_resources';
import { Button } from '../ui/Button';

interface ExploreItemProps {
  isCurrent: boolean;
  onOpen: () => void;
}

/** The whole map, apart from all runs of the player. */
export function ExploreItem({ isCurrent, onOpen }: ExploreItemProps) {
  return (
    <li aria-current={isCurrent || undefined}>
      <h3>
        {text.explore.name}
        {isCurrent && <span className="run-current">{text.runs.current}</span>}
      </h3>
      <p>{text.explore.hint}</p>
      {!isCurrent && (
        <div className="button-row">
          <Button label={text.runs.openNamed(text.explore.name)} onClick={onOpen}>
            {text.runs.open}
          </Button>
        </div>
      )}
    </li>
  );
}
