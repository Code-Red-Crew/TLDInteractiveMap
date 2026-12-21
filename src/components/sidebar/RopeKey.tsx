import { ANCHOR_RING, ROPE_IN_PLACE, ROPE_MISSING, ROPE_TWIST } from '../../constants/ropes';
import { text } from '../../text_resources';
import { ropeShape } from '../../utils/ropeShape';

/** The same drawing as on the map, for the legend. */
function RopeSample({ isMissing }: { isMissing: boolean }) {
  const { curve, twist, middle } = ropeShape({ x: 40, y: 0 });
  return (
    <svg viewBox="-6 -6 52 20" aria-hidden="true">
      {(isMissing ? ROPE_MISSING : ROPE_IN_PLACE).map(({ color, width, dash }) => (
        <path
          key={width}
          d={curve}
          stroke={color}
          strokeWidth={width}
          strokeDasharray={dash?.join(' ')}
        />
      ))}
      {isMissing ? (
        <circle
          cx={middle.x}
          cy={middle.y}
          r={ANCHOR_RING.radius}
          fill={ANCHOR_RING.fill}
          stroke={ANCHOR_RING.color}
          strokeWidth={ANCHOR_RING.width}
        />
      ) : (
        <path d={twist} stroke={ROPE_TWIST.color} strokeWidth={ROPE_TWIST.width} />
      )}
    </svg>
  );
}

/** Legend key of the rope drawn between the top and the bottom of a climb. */
export function RopeKey() {
  return (
    <div className="legend-key">
      <p>{text.sidebar.ropeKey}</p>
      <ul>
        <li>
          <RopeSample isMissing={false} />
          {text.sidebar.ropeInPlace}
        </li>
        <li>
          <RopeSample isMissing />
          {text.sidebar.bringRope}
        </li>
      </ul>
    </div>
  );
}
