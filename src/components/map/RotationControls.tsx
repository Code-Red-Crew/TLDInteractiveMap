import { ROTATION_STEP } from '../../constants/map';
import { TOOL_ICONS } from '../../constants/toolIcons';
import { northUp } from '../../utils/rotation';
import { IconButton } from '../ui/IconButton';
import { MapControl } from './MapControl';

export interface RotationButtons {
  upright: string;
  /** Turns with the map: a needle that points north, or an arrow to the top of a plan. */
  uprightIcon: string;
  left: string;
  right: string;
}

interface RotationControlsProps {
  /** Degrees the map is turned clockwise. */
  rotation: number;
  buttons: RotationButtons;
  onChange: (rotation: number) => void;
}

/** Buttons that turn the map, above the zoom buttons. */
export function RotationControls({ rotation, buttons, onChange }: RotationControlsProps) {
  return (
    <MapControl position="bottomright" className="map-rotation">
      <IconButton
        label={buttons.upright}
        path={buttons.uprightIcon}
        onClick={() => onChange(northUp(rotation))}
      />
      <IconButton
        label={buttons.left}
        path={TOOL_ICONS.turnLeft}
        onClick={() => onChange(rotation - ROTATION_STEP)}
      />
      <IconButton
        label={buttons.right}
        path={TOOL_ICONS.turnRight}
        onClick={() => onChange(rotation + ROTATION_STEP)}
      />
    </MapControl>
  );
}
