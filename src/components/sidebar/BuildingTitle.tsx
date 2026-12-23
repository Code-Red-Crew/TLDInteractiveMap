import { TOOL_ICONS } from '../../constants/toolIcons';
import { text } from '../../text_resources';
import { longestWord } from '../../utils/longestWord';

interface BuildingTitleProps {
  name: string;
  regionName: string;
  onBack: () => void;
}

/** The name of the open building, in place of the region's, with the way back to the region. */
export function BuildingTitle({ name, regionName, onBack }: BuildingTitleProps) {
  return (
    <div className="building-title">
      <button type="button" aria-label={text.interior.back(regionName)} onClick={onBack}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d={TOOL_ICONS.back} />
        </svg>
        {regionName}
      </button>
      <h2 className="region-name" style={{ '--longest-word': longestWord(name) }}>
        {name}
      </h2>
    </div>
  );
}
