import {
  DIE_DOTS,
  DIE_DOTS_LINE_WIDTH,
  QUESTION_MARK,
  QUESTION_MARK_LINE_WIDTH,
} from '../../constants/markerCanvas';
import { text } from '../../text_resources';

/** Legend key of the two tags that `MarkerPainter` draws on markers that a run can be without. */
export function SpawnKey() {
  return (
    <ul className="spawn-key">
      <li>
        <svg className="spawn-tag" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="1" y="1" width="22" height="22" rx="4" />
          <path d={DIE_DOTS} strokeWidth={DIE_DOTS_LINE_WIDTH} />
        </svg>
        {text.sidebar.randomKey}
      </li>
      <li>
        <svg className="spawn-tag" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="11" />
          <path d={QUESTION_MARK} strokeWidth={QUESTION_MARK_LINE_WIDTH} />
        </svg>
        {text.sidebar.chanceKey}
      </li>
    </ul>
  );
}
