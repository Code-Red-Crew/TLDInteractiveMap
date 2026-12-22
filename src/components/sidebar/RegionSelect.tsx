import type { Region } from '../../data/schema';
import { text } from '../../text_resources';
import { longestWord } from '../../utils/longestWord';
import { SelectMenu } from '../ui/SelectMenu';

interface RegionSelectProps {
  regions: readonly Pick<Region, 'id' | 'name'>[];
  value: string;
  onChange: (regionId: string) => void;
}

/** The name of the open region, in large type, which is also the way to pick another one. */
export function RegionSelect({ regions, value, onChange }: RegionSelectProps) {
  const current = regions.find(({ id }) => id === value);

  return (
    <div className="region-select">
      <SelectMenu label={text.sidebar.region} options={regions} value={value} onChange={onChange}>
        <span
          className="region-name"
          style={{ '--longest-word': longestWord(current?.name ?? '') }}
        >
          {current?.name}
        </span>
        <span className="region-change" aria-hidden="true">
          {text.sidebar.change}
        </span>
      </SelectMenu>
    </div>
  );
}
