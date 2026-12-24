import { ROPE_COLORS } from '../../constants/ropes';
import { TYPE_ICONS } from '../../constants/typeIcons';
import { MarkerType } from '../../enums/MarkerType';
import { text } from '../../text_resources';
import { LineIcon } from '../ui/LineIcon';

/** Legend key of the colours of rope climbs. */
export function RopeKey() {
  const icon = TYPE_ICONS[MarkerType.RopeClimb];
  return (
    <div className="legend-key">
      <p>{text.sidebar.ropeKey}</p>
      <ul>
        <li>
          <LineIcon path={icon} color={ROPE_COLORS.inPlace} />
          {text.sidebar.ropeInPlace}
        </li>
        <li>
          <LineIcon path={icon} color={ROPE_COLORS.missing} />
          {text.sidebar.bringRope}
        </li>
      </ul>
    </div>
  );
}
