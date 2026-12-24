import { DIE_DOTS, DIE_DOTS_LINE_WIDTH } from '../../constants/markerCanvas';
import { text } from '../../text_resources';

interface RandomLootKeyProps {
  /** How many markers have it. */
  count: number;
}

/** Legend key of the die that `MarkerPainter` draws on places with random loot. */
export function RandomLootKey({ count }: RandomLootKeyProps) {
  return (
    <div className="legend-switch">
      <div className="random-loot-key">
        <svg className="spawn-tag" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="1" y="1" width="22" height="22" rx="4" />
          <path d={DIE_DOTS} strokeWidth={DIE_DOTS_LINE_WIDTH} />
        </svg>
        {text.sidebar.randomLoot}
        <span className="leader" />
        <span className="count">{count}</span>
      </div>
      <p>{text.sidebar.randomLootHint}</p>
    </div>
  );
}
