import type { Settings } from '../../data/settings';
import { text } from '../../text_resources';
import { CheckboxField } from '../ui/CheckboxField';

type MapDetails = Pick<
  Settings,
  'showPlaceNames' | 'showPaperGrain' | 'showHeights' | 'showTrees' | 'groupMarkers'
>;

interface MapDetailsFieldProps extends MapDetails {
  /** The open map has names of places. */
  hasPlaceNames: boolean;
  /** The open map can colour the land by its height. */
  hasHeights: boolean;
  /** The open map can be drawn on paper. */
  hasPaperGrain: boolean;
  /** The open map has trees that can be left out. */
  hasTrees: boolean;
  onChange: (changes: Partial<MapDetails>) => void;
}

/** Switches for how the map is drawn. */
export function MapDetailsField({
  showPlaceNames,
  showPaperGrain,
  showHeights,
  showTrees,
  groupMarkers,
  hasPlaceNames,
  hasHeights,
  hasPaperGrain,
  hasTrees,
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
      {hasHeights && (
        <CheckboxField
          checked={showHeights}
          onChange={() => onChange({ showHeights: !showHeights })}
        >
          {text.settings.heights}
        </CheckboxField>
      )}
      {hasTrees && (
        <CheckboxField checked={showTrees} onChange={() => onChange({ showTrees: !showTrees })}>
          {text.settings.trees}
        </CheckboxField>
      )}
      {hasPaperGrain && (
        <CheckboxField
          checked={showPaperGrain}
          onChange={() => onChange({ showPaperGrain: !showPaperGrain })}
        >
          {text.settings.paperGrain}
        </CheckboxField>
      )}
      <CheckboxField
        checked={groupMarkers}
        onChange={() => onChange({ groupMarkers: !groupMarkers })}
      >
        {text.settings.groupMarkers}
      </CheckboxField>
    </fieldset>
  );
}
