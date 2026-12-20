import { GROUP_COLORS } from '../../constants/markers';
import type { Marker } from '../../data/schema';
import type { MarkerGroup } from '../../enums/MarkerGroup';
import type { MarkerType } from '../../enums/MarkerType';
import { text } from '../../text_resources';
import { markersOfTypes, typesInGroup } from '../../utils/markers';
import { CheckboxField } from '../ui/CheckboxField';
import { Collapsible } from '../ui/Collapsible';
import { ColorSwatch } from '../ui/ColorSwatch';

interface MarkerGroupFilterProps {
  group: MarkerGroup;
  markers: readonly Marker[];
  visible: ReadonlySet<MarkerType>;
  onToggle: (types: readonly MarkerType[]) => void;
}

export function MarkerGroupFilter({ group, markers, visible, onToggle }: MarkerGroupFilterProps) {
  const types = typesInGroup(group);
  const visibleCount = types.filter((type) => visible.has(type)).length;
  const countOf = (counted: readonly MarkerType[]) =>
    markersOfTypes(markers, new Set(counted)).length;

  return (
    <Collapsible
      toggleLabel={text.sidebar.showTypes(text.groups[group])}
      header={
        <CheckboxField
          checked={visibleCount === types.length}
          indeterminate={visibleCount > 0 && visibleCount < types.length}
          onChange={() => onToggle(types)}
        >
          <ColorSwatch color={GROUP_COLORS[group]} />
          {text.groups[group]}
          <span className="count">{countOf(types)}</span>
        </CheckboxField>
      }
    >
      {types.map((type) => (
        <CheckboxField key={type} checked={visible.has(type)} onChange={() => onToggle([type])}>
          {text.types[type]}
          <span className="count">{countOf([type])}</span>
        </CheckboxField>
      ))}
    </Collapsible>
  );
}
