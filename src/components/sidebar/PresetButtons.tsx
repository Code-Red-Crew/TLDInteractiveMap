import { FILTER_PRESETS, PRESET_TYPES } from '../../constants/filterPresets';
import { MARKER_TYPES } from '../../constants/markers';
import type { MarkerType } from '../../enums/MarkerType';
import { text } from '../../text_resources';
import { showsExactly } from '../../utils/markers';

interface PresetButtonsProps {
  /** The types that the legend lists. */
  listed: readonly MarkerType[];
  visible: ReadonlySet<MarkerType>;
  onReplace: (types: readonly MarkerType[]) => void;
}

/** Shows only the markers for one purpose. Pressing the chosen one again shows all of them. */
export function PresetButtons({ listed, visible, onReplace }: PresetButtonsProps) {
  const presets = FILTER_PRESETS.filter((preset) =>
    PRESET_TYPES[preset].some((type) => listed.includes(type)),
  );

  return (
    <div className="preset-buttons" role="group" aria-label={text.sidebar.presets}>
      {presets.map((preset) => {
        const types = PRESET_TYPES[preset];
        const isChosen = showsExactly(types, visible, listed);
        return (
          <button
            key={preset}
            type="button"
            aria-pressed={isChosen}
            onClick={() => onReplace(isChosen ? MARKER_TYPES : types)}
          >
            {text.sidebar.presetNames[preset]}
          </button>
        );
      })}
    </div>
  );
}
