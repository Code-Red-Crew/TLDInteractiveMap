import { MARKER_GROUPS, MARKER_TYPES } from '../../constants/markers';
import type { Marker } from '../../data/schema';
import type { MarkerType } from '../../enums/MarkerType';
import { text } from '../../text_resources';
import { MarkerGroupFilter } from './MarkerGroupFilter';

interface MarkerFilterProps {
  markers: readonly Marker[];
  visible: ReadonlySet<MarkerType>;
  foundIds: ReadonlySet<string>;
  onToggle: (types: readonly MarkerType[]) => void;
  onReplace: (types: readonly MarkerType[]) => void;
}

export function MarkerFilter({
  markers,
  visible,
  foundIds,
  onToggle,
  onReplace,
}: MarkerFilterProps) {
  return (
    <fieldset className="marker-filter">
      <legend className="visually-hidden">{text.sidebar.markers}</legend>
      <div className="marker-filter-header">
        <span aria-hidden="true">{text.sidebar.markers}</span>
        <button
          type="button"
          className="text-button"
          aria-label={text.sidebar.showAll}
          onClick={() => onReplace(MARKER_TYPES)}
        >
          {text.sidebar.showAllShort}
        </button>
        <button
          type="button"
          className="text-button"
          aria-label={text.sidebar.hideAll}
          onClick={() => onReplace([])}
        >
          {text.sidebar.hideAllShort}
        </button>
      </div>
      {MARKER_GROUPS.map((group) => (
        <MarkerGroupFilter
          key={group}
          group={group}
          markers={markers}
          visible={visible}
          foundIds={foundIds}
          onToggle={onToggle}
        />
      ))}
    </fieldset>
  );
}
