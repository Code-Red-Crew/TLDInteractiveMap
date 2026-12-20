import { MARKER_GROUPS } from '../../constants/markers';
import type { Marker } from '../../data/schema';
import type { MarkerType } from '../../enums/MarkerType';
import { text } from '../../text_resources';
import { MarkerGroupFilter } from './MarkerGroupFilter';

interface MarkerFilterProps {
  markers: readonly Marker[];
  visible: ReadonlySet<MarkerType>;
  onToggle: (types: readonly MarkerType[]) => void;
}

export function MarkerFilter({ markers, visible, onToggle }: MarkerFilterProps) {
  return (
    <fieldset>
      <legend>{text.sidebar.markers}</legend>
      {MARKER_GROUPS.map((group) => (
        <MarkerGroupFilter
          key={group}
          group={group}
          markers={markers}
          visible={visible}
          onToggle={onToggle}
        />
      ))}
    </fieldset>
  );
}
