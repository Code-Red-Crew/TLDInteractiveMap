import { MARKER_TYPES } from '../../constants/markers';
import type { MarkerType } from '../../enums/MarkerType';
import { text } from '../../text_resources';

interface ShowTypesButtonsProps {
  onReplace: (types: readonly MarkerType[]) => void;
}

/** Shows or hides every type of the legend at once. */
export function ShowTypesButtons({ onReplace }: ShowTypesButtonsProps) {
  return (
    <>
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
    </>
  );
}
