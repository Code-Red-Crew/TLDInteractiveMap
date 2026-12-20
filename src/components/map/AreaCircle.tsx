import { Circle, Tooltip } from 'react-leaflet';
import { AREA_STYLE } from '../../constants/areas';
import { DRAWING_COLOR_VALUES, DRAWING_TOUCH_WEIGHT } from '../../constants/drawings';
import type { Area } from '../../data/progress';
import type { Size } from '../../types/geometry';
import { toLatLng } from '../../utils/coordinates';

interface AreaCircleProps {
  area: Area;
  image: Size;
  /** Leave out while the map is used for something else. */
  onSelect?: () => void;
}

/** Only the edge reacts to clicks and taps, so the map inside a large area stays usable. */
export function AreaCircle({ area, image, onSelect }: AreaCircleProps) {
  const center = toLatLng(area, image);

  return (
    <>
      <Circle
        className="area"
        center={center}
        radius={area.radius}
        interactive={false}
        pathOptions={{ ...AREA_STYLE, color: DRAWING_COLOR_VALUES[area.color] }}
      />
      {onSelect && (
        <Circle
          className="drawing-touch"
          center={center}
          radius={area.radius}
          bubblingMouseEvents={false}
          pathOptions={{ opacity: 0, fill: false, weight: DRAWING_TOUCH_WEIGHT }}
          eventHandlers={{ click: onSelect }}
        >
          <Tooltip sticky>{area.name}</Tooltip>
        </Circle>
      )}
    </>
  );
}
