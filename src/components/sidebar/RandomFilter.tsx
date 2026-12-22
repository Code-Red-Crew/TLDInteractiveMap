import { RANDOM_KEY_COLOR, RANDOM_KEY_ICON } from '../../constants/markers';
import { text } from '../../text_resources';
import { CheckboxField } from '../ui/CheckboxField';
import { LineIcon } from '../ui/LineIcon';

interface RandomFilterProps {
  checked: boolean;
  foundCount: number;
  totalCount: number;
  onChange: () => void;
}

/** Legend key for markers that the game turns on by chance, and a switch to hide them. */
export function RandomFilter({ checked, foundCount, totalCount, onChange }: RandomFilterProps) {
  return (
    <div className="random-filter">
      <CheckboxField checked={checked} onChange={onChange}>
        <span className="random-badge">
          <LineIcon path={RANDOM_KEY_ICON} color={RANDOM_KEY_COLOR} />
        </span>
        {text.sidebar.showRandom}
        <span className="leader" />
        <span className="count">{text.sidebar.count(foundCount, totalCount)}</span>
      </CheckboxField>
      <p>{text.sidebar.randomHint}</p>
    </div>
  );
}
