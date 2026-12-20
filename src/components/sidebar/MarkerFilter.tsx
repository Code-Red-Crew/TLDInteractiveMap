import { MARKER_GROUPS, MARKER_TYPES } from '../../constants/markers';
import type { Marker } from '../../data/schema';
import type { MarkerType } from '../../enums/MarkerType';
import { text } from '../../text_resources';
import { Button } from '../ui/Button';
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
    <fieldset>
      <legend>{text.sidebar.markers}</legend>
      <div className="button-row">
        <Button onClick={() => onReplace(MARKER_TYPES)}>{text.sidebar.showAll}</Button>
        <Button onClick={() => onReplace([])}>{text.sidebar.hideAll}</Button>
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
