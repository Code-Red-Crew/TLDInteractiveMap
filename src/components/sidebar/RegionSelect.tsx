import type { Region } from '../../data/schema';
import { text } from '../../text_resources';

interface RegionSelectProps {
  regions: readonly Pick<Region, 'id' | 'name'>[];
  value: string;
  onChange: (regionId: string) => void;
}

/** The name of the open region, in large type, which is also the way to pick another one. */
export function RegionSelect({ regions, value, onChange }: RegionSelectProps) {
  const current = regions.find(({ id }) => id === value);

  return (
    <label className="region-select">
      <span className="region-name" aria-hidden="true">
        {current?.name}
      </span>
      <span className="region-change" aria-hidden="true">
        {text.sidebar.change}
      </span>
      <span className="visually-hidden">{text.sidebar.region}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {regions.map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );
}
