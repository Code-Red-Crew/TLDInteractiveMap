import type { ReactNode } from 'react';
import { MARKER_GROUPS, MARKER_TYPES } from '../../constants/markers';
import type { Marker } from '../../data/schema';
import type { MarkerType } from '../../enums/MarkerType';
import { text } from '../../text_resources';
import { typesInGroupWithMarkers } from '../../utils/markers';
import { MarkerGroupFilter } from './MarkerGroupFilter';
import { PresetButtons } from './PresetButtons';

interface MarkerFilterProps {
  markers: readonly Marker[];
  visible: ReadonlySet<MarkerType>;
  foundIds: ReadonlySet<string>;
  onToggle: (types: readonly MarkerType[]) => void;
  onReplace: (types: readonly MarkerType[]) => void;
  /** More keys, shown under the groups. */
  children?: ReactNode;
}

export function MarkerFilter({
  markers,
  visible,
  foundIds,
  onToggle,
  onReplace,
  children,
}: MarkerFilterProps) {
  const groups = MARKER_GROUPS.map((group) => ({
    group,
    types: typesInGroupWithMarkers(group, markers),
  })).filter(({ types }) => types.length > 0);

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
      <PresetButtons
        listed={groups.flatMap(({ types }) => types)}
        visible={visible}
        onReplace={onReplace}
      />
      {groups.map(({ group, types }) => (
        <MarkerGroupFilter
          key={group}
          group={group}
          types={types}
          markers={markers}
          visible={visible}
          foundIds={foundIds}
          onToggle={onToggle}
        />
      ))}
      {children}
    </fieldset>
  );
}
