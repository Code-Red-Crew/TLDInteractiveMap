import type { Settings } from '../../data/settings';
import { text } from '../../text_resources';
import { CheckboxField } from '../ui/CheckboxField';

type MapDetails = Pick<Settings, 'showPlaceNames' | 'showPaperGrain'>;

interface MapDetailsFieldProps extends MapDetails {
  /** The open map has names of places. */
  hasPlaceNames: boolean;
  onChange: (changes: Partial<MapDetails>) => void;
}

/** Switches for what is drawn on the map besides markers. */
export function MapDetailsField({
  showPlaceNames,
  showPaperGrain,
  hasPlaceNames,
  onChange,
}: MapDetailsFieldProps) {
  return (
    <fieldset>
      <legend>{text.settings.mapDetails}</legend>
      {hasPlaceNames && (
        <CheckboxField
          checked={showPlaceNames}
          onChange={() => onChange({ showPlaceNames: !showPlaceNames })}
        >
          {text.settings.placeNames}
        </CheckboxField>
      )}
      <CheckboxField
        checked={showPaperGrain}
        onChange={() => onChange({ showPaperGrain: !showPaperGrain })}
      >
        {text.settings.paperGrain}
      </CheckboxField>
    </fieldset>
  );
}
