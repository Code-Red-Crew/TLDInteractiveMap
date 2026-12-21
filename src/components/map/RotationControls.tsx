import { ROTATION_STEP } from '../../constants/map';
import { TOOL_ICONS } from '../../constants/toolIcons';
import { text } from '../../text_resources';
import { northUp } from '../../utils/rotation';
import { IconButton } from '../ui/IconButton';
import { MapControl } from './MapControl';

interface RotationControlsProps {
  /** Degrees the map is turned clockwise. */
  rotation: number;
  onChange: (rotation: number) => void;
}

/** Buttons that turn the map, above the zoom buttons. The first one's needle points north. */
export function RotationControls({ rotation, onChange }: RotationControlsProps) {
  return (
    <MapControl position="bottomright" className="map-rotation">
      <IconButton
        label={text.map.northUp}
        path={TOOL_ICONS.north}
        onClick={() => onChange(northUp(rotation))}
      />
      <IconButton
        label={text.map.turnLeft}
        path={TOOL_ICONS.turnLeft}
        onClick={() => onChange(rotation - ROTATION_STEP)}
      />
      <IconButton
        label={text.map.turnRight}
        path={TOOL_ICONS.turnRight}
        onClick={() => onChange(rotation + ROTATION_STEP)}
      />
    </MapControl>
  );
}
