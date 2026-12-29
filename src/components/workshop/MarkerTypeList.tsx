import type { MarkerType } from '../../enums/MarkerType';
import { text as siteText } from '../../text_resources';
import { workshopText as text } from '../../text_resources/workshop';
import { Button } from '../ui/Button';
import { CheckboxField } from '../ui/CheckboxField';

interface MarkerTypeListProps {
  /** How many markers each type has. */
  counts: ReadonlyMap<MarkerType, number>;
  hidden: ReadonlySet<MarkerType>;
  onChange: (hidden: readonly MarkerType[]) => void;
}

/** Switches for the types of markers that the workshop shows. It changes nothing on the site. */
export function MarkerTypeList({ counts, hidden, onChange }: MarkerTypeListProps) {
  const types = [...counts.keys()].sort((a, b) =>
    siteText.types[a].localeCompare(siteText.types[b]),
  );
  const shown = types.filter((type) => !hidden.has(type));
  // Types that this map does not have stay as they are.
  const others = [...hidden].filter((type) => !counts.has(type));

  return (
    <details>
      <summary>{text.markerTypes(shown.length, types.length)}</summary>
      <div className="workshop-row">
        <Button onClick={() => onChange(others)}>{text.showAllTypes}</Button>
        <Button onClick={() => onChange([...others, ...types])}>{text.hideAllTypes}</Button>
      </div>
      <fieldset>
        <legend className="visually-hidden">{text.markerTypesLegend}</legend>
        {types.map((type) => (
          <CheckboxField
            key={type}
            checked={!hidden.has(type)}
            onChange={() =>
              onChange(
                hidden.has(type) ? [...hidden].filter((one) => one !== type) : [...hidden, type],
              )
            }
          >
            {text.layerCount(siteText.types[type], counts.get(type) ?? 0)}
          </CheckboxField>
        ))}
      </fieldset>
    </details>
  );
}
