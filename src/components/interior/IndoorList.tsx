import { GROUP_COLORS, TYPE_GROUPS } from '../../constants/markers';
import { TYPE_ICONS } from '../../constants/typeIcons';
import type { Marker } from '../../data/schema';
import { text } from '../../text_resources';
import { mayBeMissing } from '../../utils/markers';
import { LineIcon } from '../ui/LineIcon';

interface IndoorListProps {
  markers: readonly Marker[];
  foundIds: ReadonlySet<string>;
  onSelect: (marker: Marker) => void;
  onToggleFound: (marker: Marker) => void;
}

/** What is on a floor, as a list: easier to hit on a phone than markers that lie close together. */
export function IndoorList({ markers, foundIds, onSelect, onToggleFound }: IndoorListProps) {
  if (markers.length === 0) return <p className="indoor-list-empty">{text.interior.empty}</p>;

  return (
    <ul className="indoor-list" aria-label={text.interior.list}>
      {markers.map((marker) => (
        <li key={marker.id} data-found={foundIds.has(marker.id)}>
          <button type="button" onClick={() => onSelect(marker)}>
            <LineIcon
              path={TYPE_ICONS[marker.type]}
              color={GROUP_COLORS[TYPE_GROUPS[marker.type]]}
            />
            <span>
              {marker.name}
              <small>
                {[
                  text.types[marker.type],
                  ...(mayBeMissing(marker) ? [text.interior.maybe] : []),
                ].join(', ')}
              </small>
            </span>
          </button>
          <label>
            <input
              type="checkbox"
              aria-label={text.interior.foundNamed(marker.name)}
              checked={foundIds.has(marker.id)}
              onChange={() => onToggleFound(marker)}
            />
          </label>
        </li>
      ))}
    </ul>
  );
}
