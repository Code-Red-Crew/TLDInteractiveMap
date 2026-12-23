import { MarkerType } from '../../enums/MarkerType';
import { ROPE_COLORS, ROPE_OUTLINES, ROPE_WIDTH } from '../../constants/ropes';
import { TYPE_ICONS } from '../../constants/typeIcons';
import { text } from '../../text_resources';

/** The same drawing as on the map, for the legend. */
function RopeSample({ color }: { color: string }) {
  return (
    <svg viewBox="-1 0 27 25" aria-hidden="true">
      {[...ROPE_OUTLINES, { color, width: ROPE_WIDTH }].map((line) => (
        <path
          key={line.width}
          d={TYPE_ICONS[MarkerType.RopeClimb]}
          stroke={line.color}
          strokeWidth={line.width}
        />
      ))}
    </svg>
  );
}

/** Legend key of the coils that mark rope climbs. */
export function RopeKey() {
  return (
    <div className="legend-key">
      <p>{text.sidebar.ropeKey}</p>
      <ul>
        <li>
          <RopeSample color={ROPE_COLORS.inPlace} />
          {text.sidebar.ropeInPlace}
        </li>
        <li>
          <RopeSample color={ROPE_COLORS.missing} />
          {text.sidebar.bringRope}
        </li>
      </ul>
    </div>
  );
}
