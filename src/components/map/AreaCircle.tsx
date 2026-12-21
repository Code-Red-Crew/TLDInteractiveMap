import { Circle, CircleMarker, Tooltip } from 'react-leaflet';
import { AREA_STYLE } from '../../constants/areas';
import { DRAWING_COLOR_VALUES, DRAWING_TOUCH_WEIGHT } from '../../constants/drawings';
import type { Area } from '../../data/progress';
import type { Size } from '../../types/geometry';
import { toLatLng } from '../../utils/coordinates';
import { hatchPatternId } from '../../utils/drawings';

interface AreaCircleProps {
  area: Area;
  image: Size;
  /** Leave out while the map is used for something else. */
  onSelect?: () => void;
}

/**
 * A hatched circle with a dashed edge and its name written below it in pencil. A click or tap
 * anywhere on it opens it; markers lie above it, so they still open as usual.
 */
export function AreaCircle({ area, image, onSelect }: AreaCircleProps) {
  const center = toLatLng(area, image);
  const bottom = toLatLng({ x: area.x, y: area.y + area.radius }, image);
  const color = DRAWING_COLOR_VALUES[area.color];

  return (
    <>
      <Circle
        className="area"
        center={center}
        radius={area.radius}
        interactive={false}
        pathOptions={{ ...AREA_STYLE, color, fillColor: `url(#${hatchPatternId(area.color)})` }}
      />
      {/* An invisible point at the bottom of the edge carries the name. */}
      <CircleMarker
        center={bottom}
        radius={0}
        interactive={false}
        pathOptions={{ opacity: 0, fillOpacity: 0 }}
      >
        <Tooltip permanent direction="bottom" className="area-label">
          <span style={{ color }}>{area.name}</span>
        </Tooltip>
      </CircleMarker>
      {onSelect && (
        <Circle
          className="drawing-touch"
          center={center}
          radius={area.radius}
          bubblingMouseEvents={false}
          // An invisible fill still catches clicks, so the inside reacts too.
          pathOptions={{ opacity: 0, fillOpacity: 0, weight: DRAWING_TOUCH_WEIGHT }}
          eventHandlers={{ click: onSelect }}
        >
          <Tooltip sticky>{area.name}</Tooltip>
        </Circle>
      )}
    </>
  );
}
