import { GROUP_ICONS } from '../../constants/groupIcons';
import { GROUP_COLORS } from '../../constants/markers';
import { TYPE_ICONS } from '../../constants/typeIcons';
import type { Marker } from '../../data/schema';
import type { MarkerGroup } from '../../enums/MarkerGroup';
import type { MarkerType } from '../../enums/MarkerType';
import { text } from '../../text_resources';
import { markersOfTypes } from '../../utils/markers';
import { CheckboxField } from '../ui/CheckboxField';
import { Collapsible } from '../ui/Collapsible';
import { LineIcon } from '../ui/LineIcon';

interface MarkerGroupFilterProps {
  group: MarkerGroup;
  /** The group's types to list; empty types are left out by the caller. */
  types: readonly MarkerType[];
  markers: readonly Marker[];
  visible: ReadonlySet<MarkerType>;
  foundIds: ReadonlySet<string>;
  onToggle: (types: readonly MarkerType[]) => void;
}

export function MarkerGroupFilter({
  group,
  types,
  markers,
  visible,
  foundIds,
  onToggle,
}: MarkerGroupFilterProps) {
  const visibleCount = types.filter((type) => visible.has(type)).length;
  const countOf = (counted: readonly MarkerType[]) => {
    const all = markersOfTypes(markers, new Set(counted));
    const found = all.filter(({ id }) => foundIds.has(id));
    return text.sidebar.count(found.length, all.length);
  };

  return (
    <Collapsible
      toggleLabel={text.sidebar.showTypes(text.groups[group])}
      header={
        <CheckboxField
          checked={visibleCount === types.length}
          indeterminate={visibleCount > 0 && visibleCount < types.length}
          onChange={() => onToggle(types)}
        >
          <LineIcon path={GROUP_ICONS[group]} color={GROUP_COLORS[group]} />
          {text.groups[group]}
          <span className="leader" />
          <span className="count">{countOf(types)}</span>
        </CheckboxField>
      }
    >
      {types.map((type) => (
        <CheckboxField key={type} checked={visible.has(type)} onChange={() => onToggle([type])}>
          <LineIcon path={TYPE_ICONS[type]} color={GROUP_COLORS[group]} />
          {text.types[type]}
          <span className="leader" />
          <span className="count">{countOf([type])}</span>
        </CheckboxField>
      ))}
    </Collapsible>
  );
}
