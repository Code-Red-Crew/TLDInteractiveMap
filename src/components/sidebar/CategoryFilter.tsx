import { CATEGORY_COLORS, MARKER_CATEGORIES } from '../../constants/markers';
import type { Marker } from '../../data/schema';
import type { MarkerCategory } from '../../enums/MarkerCategory';
import { text } from '../../text_resources';
import { CheckboxField } from '../ui/CheckboxField';
import { ColorSwatch } from '../ui/ColorSwatch';

interface CategoryFilterProps {
  markers: readonly Marker[];
  visible: ReadonlySet<MarkerCategory>;
  onToggle: (category: MarkerCategory) => void;
}

export function CategoryFilter({ markers, visible, onToggle }: CategoryFilterProps) {
  return (
    <fieldset>
      <legend>{text.sidebar.markers}</legend>
      {MARKER_CATEGORIES.map((category) => (
        <CheckboxField
          key={category}
          checked={visible.has(category)}
          onChange={() => onToggle(category)}
        >
          <ColorSwatch color={CATEGORY_COLORS[category]} />
          {text.categories[category]}
          <span className="count">{markers.filter((m) => m.category === category).length}</span>
        </CheckboxField>
      ))}
    </fieldset>
  );
}
